export class EntityManager {
  constructor() {
    this.entities = [];
    this.entitiesById = new Map();
  }

  add(entity) {
    if (!entity || entity.destroyed) {
      return false;
    }

    if (this.entitiesById.has(entity.id)) {
      throw new Error(`Entity ID already exists: ${entity.id}`);
    }

    this.entities.push(entity);
    this.entitiesById.set(entity.id, entity);
    return true;
  }

  remove(entityOrId) {
    const entity = typeof entityOrId === "string"
      ? this.entitiesById.get(entityOrId)
      : entityOrId;

    if (!entity) {
      return false;
    }

    const index = this.entities.indexOf(entity);
    if (index !== -1) {
      this.entities.splice(index, 1);
    }

    this.entitiesById.delete(entity.id);

    if (!entity.destroyed) {
      entity.destroy();
    }

    return true;
  }

  findById(id) {
    return this.entitiesById.get(id) || null;
  }

  update(deltaTime) {
    for (const entity of this.entities) {
      if (!entity.destroyed && entity.active) {
        entity.update(deltaTime);
      }
    }
  }

  render(context) {
    for (const entity of this.entities) {
      if (!entity.destroyed && entity.visible && entity.active) {
        entity.render(context);
      }
    }
  }

  clear() {
    for (const entity of this.entities) {
      if (!entity.destroyed) {
        entity.destroy();
      }
    }

    this.entities.length = 0;
    this.entitiesById.clear();
  }

  destroy() {
    this.clear();
  }
}
