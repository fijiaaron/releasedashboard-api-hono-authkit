import { ResourceBase, RESOURCE_TYPES } from "./resource.js"
import type { ResourceType } from "./resource.js"

type DropFirst<T extends any[]> = T extends [any, ...infer R] ? R : never
type ResourceBaseArgs = ConstructorParameters<typeof ResourceBase>
type EnvironmentArgs = DropFirst<ResourceBaseArgs>

export class Environment extends ResourceBase {
	constructor(...args: ConstructorParameters<typeof ResourceBase>) {
		super(...args)
	}
}