export const RESOURCE_TYPES = {
	project: 'project', 
	environment: 'environment'
};

export const RESOURCE_STATUSES = {
	active: 'active',
	inactive: 'inactive',
};

export type ResourceType = keyof typeof RESOURCE_TYPES;

export type ResourceStatus = keyof typeof RESOURCE_STATUSES;

export type ResourceAttributes = Record<string, unknown>;

export type ResourceMetadata = {
	created: Date | string | undefined,
	updated: Date | string | undefined,
}

export type Resource = {
	type: ResourceType;
	name: string;
	id: number | undefined;
	status?: ResourceStatus;
	attributes?: ResourceAttributes;
	metadata?: ResourceMetadata;

	toJSON(): string;
}

export type ResourceDTO = {
	type: ResourceType
	name: string
	id: number | undefined
	status?: ResourceStatus
	attributes?: ResourceAttributes
	metadata?: {
		created?: Date | string | undefined
		updated?: Date | string | undefined
	}
}

export type ResourceBuilder<T extends Resource = Resource> = {
  fromJSON(json: string | object): T
}

export abstract class ResourceBase implements Resource {
	type: ResourceType;
	name: string;
	id: number | undefined;
	status: ResourceStatus;
	attributes: ResourceAttributes;
	metadata: ResourceMetadata ;

	constructor(
			type:ResourceType, 
			name:string, 
			id:number|undefined=undefined, 
			status?:ResourceStatus, 
			attributes:ResourceAttributes = {}, 
			metadata?:ResourceMetadata) {
		this.type = type;
		this.name = name;
		this.id = id;
		this.status = status || 'active';
		this.attributes = attributes;
		const now = new Date();
		this.metadata = metadata || { created: now, updated: now };
	}

	toJSON(): string {
		return JSON.stringify({
			type: this.type,
			name: this.name,
			id: this.id,
			status: this.status,
			attributes: this.attributes,
			metadata: {
				created:
					this.metadata.created instanceof Date
						? this.metadata.created.toISOString()
						: this.metadata.created,
				updated:
					this.metadata.updated instanceof Date
						? this.metadata.updated.toISOString()
						: this.metadata.updated,
			},
		});
	}

	static fromJSON<T extends ResourceBase>(
			this: new (
				type: ResourceType, 
				name: string,
				id: number|undefined,
				status?: ResourceStatus,
				attributes?: ResourceAttributes,
				metadata?: ResourceMetadata,
			) => T,
    		input:T): T {
		
		// parse JSON if it's a string
		const obj = typeof input === 'string' ? JSON.parse(input) : input
		
		// set resource type from string
		const type = String(obj.type) as ResourceType
		
		// get resource name (no surprises here)
		const name = String(obj.name)
		
		// check for valid (numeric) id
		let id: number | undefined = undefined
		if (obj.id !== undefined && obj.id !== null) {
			const n = Number(obj.id)
			if (!Number.isNaN(n)) id = n
		}

		// check status
		const status: ResourceStatus = obj?.status === 'inactive' ? 'inactive' : 'active';
		
		// check attributes
		const attributes = obj?.attributes && typeof obj.attributes === 'object' ? obj.attributes : {};
		
		// check metadata (date for created and updated)
		const created = obj?.metadata?.created ? new Date(obj.metadata.created) : undefined;
    	const updated = obj?.metadata?.updated ? new Date(obj.metadata.updated) : undefined;
		const metadata:ResourceMetadata = {created, updated};
		if (created) metadata.created = created;
		if (updated) metadata.updated = updated;

		// create instance
		return new this(obj.type, String(obj.name), Number(obj.id),  status, attributes, metadata);
	}
}
