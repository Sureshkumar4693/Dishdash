/**
 * Base Repository Class
 * Provides data access layer abstraction
 */
class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  /**
   * Create a new document
   */
  async create(data) {
    return await this.model.create(data);
  }

  /**
   * Find document by ID
   */
  async findById(id) {
    return await this.model.findById(id);
  }

  /**
   * Find one document
   */
  async findOne(query) {
    return await this.model.findOne(query);
  }

  /**
   * Find multiple documents
   */
  async find(query, options = {}) {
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

    return await queryBuilder.sort(sort).skip(skip).limit(limit);
  }

  /**
   * Count documents
   */
  async count(query) {
    return await this.model.countDocuments(query);
  }

  /**
   * Update document by ID
   */
  async updateById(id, data) {
    return await this.model.findByIdAndUpdate(id, data, { new: true, runValidators: true });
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
}

module.exports = BaseRepository;
