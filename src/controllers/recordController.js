const Record = require('../models/Record');
const { validationResult } = require('express-validator');
const { success, error } = require('../utils/response');

// Create record (admin)
exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return error(res, 'Validation failed', errors.array(), 400);

  try {
    const payload = { ...req.body, createdBy: req.user._id };
    const rec = new Record(payload);
    await rec.save();
    return success(res, 'Record created successfully', { record: rec }, 201);
  } catch (err) {
    return error(res, 'Failed to create record', [], 500);
  }
};

// Get list with filters
exports.list = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, category, startDate, endDate, sortBy = 'date', order = 'desc' } = req.query;
    const query = { isDeleted: false };
    if (type) query.type = type;
    if (category) query.category = category;
    if (startDate || endDate) query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);

    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;

    const skip = (Number(page) - 1) * Number(limit);
    const [records, total] = await Promise.all([
      Record.find(query).sort(sort).skip(skip).limit(Number(limit)).populate('createdBy', 'name email'),
      Record.countDocuments(query)
    ]);

    const meta = { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) };
    return success(res, 'Records fetched', { records, meta });
  } catch (err) {
    return error(res, 'Failed to fetch records', [], 500);
  }
};

exports.get = async (req, res) => {
  try {
    const rec = await Record.findOne({ _id: req.params.id, isDeleted: false }).populate('createdBy', 'name email');
    if (!rec) return error(res, 'Record not found', [], 404);
    return success(res, 'Record fetched', { record: rec });
  } catch (err) {
    return error(res, 'Failed to fetch record', [], 500);
  }
};

exports.update = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return error(res, 'Validation failed', errors.array(), 400);

  try {
    const rec = await Record.findById(req.params.id);
    if (!rec || rec.isDeleted) return error(res, 'Record not found', [], 404);
    Object.assign(rec, req.body);
    await rec.save();
    return success(res, 'Record updated', { record: rec });
  } catch (err) {
    return error(res, 'Failed to update record', [], 500);
  }
};

exports.remove = async (req, res) => {
  try {
    // soft delete
    const rec = await Record.findById(req.params.id);
    if (!rec || rec.isDeleted) return error(res, 'Record not found', [], 404);
    rec.isDeleted = true;
    await rec.save();
    return success(res, 'Record deleted', {});
  } catch (err) {
    return error(res, 'Failed to delete record', [], 500);
  }
};
