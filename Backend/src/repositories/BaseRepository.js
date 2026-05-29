


export class BaseRepository {
  constructor(model) {
    this.model = model; 
  }

  async findOne(query) {
    return await this.model.findOne(query);
  }
  async findById(id) {
    return await this.model.findById(id);
  }

  async create(data) {
    return await this.model.create(data);
  }

  async updateById(id, updateData) {
    return await this.model.findByIdAndUpdate(id, updateData, { new: true });
  }
   async updateOne(query, updateData) {
    return await this.model.updateOne(query, updateData);
  }
  
    async deleteById(id) {
    return await this.model.findByIdAndDelete(id);
  }
 async deleteOne(query) {
    return await this.model.deleteOne(query);
  }
}
