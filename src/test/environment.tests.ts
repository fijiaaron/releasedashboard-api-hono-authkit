import { describe, it, expect } from 'vitest'
import { Environment } from '../models/environment'
import { RESOURCE_STATUSES } from '../models/resource'

describe('Environment Resource', () => {
  it('constructs with defaults and sets metadata dates', () => {
    const env = new Environment('environment', 'PROD', 1)

    expect(env.type).toBe('environment')
    expect(env.id).toBe(1)
    expect(env.name).toBe('PROD')
    expect(env.status).toBe('active') // default
    expect(env.attributes).toBeTypeOf('object')
    expect(env.metadata.created).toBeInstanceOf(Date)
    expect(env.metadata.updated).toBeInstanceOf(Date)
  })

  it('toJSON returns DTO with ISO strings for dates', () => {
    const env = new Environment('environment', 'STAGE', 2)

    expect(env).toMatchObject({
      id: 2,
      type: 'environment',
      name: 'STAGE',
      status: 'active',
      attributes: {},
    })

    const json = env.toJSON()

    expect(json).toMatchObject({
      id: 2,
      type: 'environment',
      name: 'STAGE',
      status: 'active',
      attributes: {},
      metadata: {}
    })

    const dto = JSON.parse(json)
    expect(typeof dto.metadata.created).toBe('string')
    expect(typeof dto.metadata.updated).toBe('string')
    // ISO format sanity check
    expect(() => new Date(dto.metadata.created!)).not.toThrow()
    expect(() => new Date(dto.metadata.updated!)).not.toThrow()
  })

  it('fromJSON(string) rehydrates Environment and Date metadata', () => {
    const json = JSON.stringify({
      type: 'environment',
      name: 'QA',
      id: 3,
      status: 'inactive',
      attributes: { region: 'us-west-2' },
      metadata: {
        created: '2025-01-01T00:00:00.000Z',
        updated: '2025-01-02T00:00:00.000Z'
      }
    })

    const env = Environment.fromJSON(json)

    expect(env).toBeInstanceOf(Environment)
    expect(env.id).toBe(3)
    expect(env.type).toBe('environment')
    expect(env.name).toBe('QA')
    expect(env.status).toBe('inactive')
    expect(env.attributes).toEqual({ region: 'us-west-2' })
    expect(env.metadata.created).toBeInstanceOf(Date)
    expect(env.metadata.updated).toBeInstanceOf(Date)
  })

  it('fromJSON(object) defaults status and attributes', () => {
    const obj = {
      type: 'environment',
      name: 'QA',
      id: 4,
      metadata: {}
    }

    const env = Environment.fromJSON(obj)

    expect(env.status).toBe(RESOURCE_STATUSES.active)
    expect(env.attributes).toEqual({})
    expect(env.metadata.created).toBeInstanceOf(Date) // base gives now()
    expect(env.metadata.updated).toBeInstanceOf(Date)
  })

  it('fromJSON with non-numeric id results in undefined id', () => {
    const obj = {
      id: 'abc',
      type: 'environment',
      name: 'Weird',
      metadata: {}
    }

    const env = Environment.fromJSON(obj)
    expect(env.id).toBeUndefined()
  })
})