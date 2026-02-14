import {AnimatedSprite, ViewContainer, Container, Point, Sprite} from "pixi.js"
// import {ViewContainer} from "pixi.js/lib/scene/view/ViewContainer";

export type TreeNode = {
  type: string | Container | Sprite | AnimatedSprite | any
  // label можно указать здесь или в props (приоритет у props.label)
  label?: string
  props?: { // параметры, которые передаются в конструктор Container | Sprite | AnimatedSprite ...
    label?: string,
    x?: number,
    y?: number,
  }
  children?: Array<TreeNode>
}


export class PixiTree extends Container {
  private readonly types: Record<string, any>
  private root

  constructor(treeData: TreeNode | Array<TreeNode>, root=null) {
    super()
    this.types = {
      "Container": Container,
      "Sprite": Sprite,
    }
    this.root = root ?? this

    let data = Array.isArray(treeData) ? treeData : [treeData]
    this.createTree(data)
  }

  createTree(data, parent=this.root) {
    for(let item of data) {
      let component = item.type

      if(item instanceof ViewContainer || item instanceof Container) {
        parent.addChild(item)
        continue
      }

      if(typeof item.type === "string") {
        component = this.getComponent(item.type)
      }

      let itemInstance = new component({
        label: item?.label,
        ...item.props,
      })
      parent.addChild(itemInstance)

      if (item?.children) {
        this.createTree(item?.children, itemInstance)
      }
    }
  }

  private getComponent(typeName) {
    return this.types?.[typeName] ?? Container
  }
}
