/**
 * Base Service Class
 * Provides common CRUD operations for services
 */
class BaseService {
  constructor(model) {
    this.model = model;
  }

  /**
   * Create a new document
   */
  async create(data) {
    const document = new this.model(data);
    return await document.save();
  }

  /**
   * Find document by ID
   */
  async findById(id, populate = []) {
    let query = this.model.findById(id);
    if (populate.length > 0) {
      populate.forEach(path => {
        query = query.populate(path);
      });
    }
    return await query;
  }

  /**
   * Find one document by query
   */
  async findOne(query, populate = []) {
    let queryBuilder = this.model.findOne(query);
    if (populate.length > 0) {
      populate.forEach(path => {
        queryBuilder = queryBuilder.populate(path);
      });
    }
    return await queryBuilder;
  }

  /**
   * Find multiple documents
   */
  async find(query = {}, options = {}) {
    const {
      populate = [],
      select = '',
      sort = '-createdAt',
      limit = 20,
      skip = 0
    } = options;

    let queryBuilder = this.model.find(query);

    if (populate.length > 0) {
      populate.forEach(path => {
        queryBuilder = queryBuilder.populate(path);
      });
    }

    if (select) {
      queryBuilder = queryBuilder.select(select);
    }

    queryBuilder = queryBuilder.sort(sort).skip(skip).limit(limit);

    return await queryBuilder;
  }

  /**
   * Count documents
   */
  async count(query = {}) {
    return await this.model.countDocuments(query);
  }

  /**
   * Update document by ID
   */
  async updateById(id, data, options = {}) {
    const { new: returnNew = true } = options;
    return await this.model.findByIdAndUpdate(
      id,
      data,
      { new: returnNew, runValidators: true }
    );
  }

  /**
   * Update one document by query
   */
  async updateOne(query, data, options = {}) {
    return await this.model.findOneAndUpdate(
      query,
      data,
      { new: true, runValidators: true, ...options }
    );
  }

  /**
   * Delete document by ID (soft delete)
   */
  async deleteById(id) {
    return await this.model.findByIdAndUpdate(
      id,
      { deletedAt: new Date() },
      { new: true }
    );
  }

  /**
   * Hard delete document by ID
   */
  async hardDeleteById(id) {
    return await this.model.findByIdAndDelete(id);
  }

  /**
   * Check if document exists
   */
  async exists(query) {
    return await this.model.exists(query);
  }
}

module.exports = BaseService;
