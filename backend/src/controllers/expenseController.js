const supabase = require('../config/supabase');
const validate = require('./validate');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const table = () => supabase.from('expenses');
const notFound = (res) => res.status(404).json({ message: 'Expense not found' });
const fail = (res, err) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
};

exports.list = async (req, res) => {
  try {
    const all = [];
    // Supabase returns at most 1000 rows at a time
    for (let from = 0; ; from += 1000) {
      let query = table().select('*').eq('user_id', req.user.id)
        .order('date', { ascending: false }).order('created_at', { ascending: false }).order('id')
        .range(from, from + 999);
      if (req.query.category) query = query.eq('category', req.query.category);
      const { data, error } = await query;
      if (error) throw error;
      all.push(...data);
      if (data.length < 1000) break;
    }
    res.json(all);
  } catch (err) {
    fail(res, err);
  }
};

// Saves every row or none, so a bad file never leaves half an import behind.
exports.importMany = async (req, res) => {
  try {
    const rows = req.body?.rows;
    if (!Array.isArray(rows) || !rows.length || rows.length > 500) {
      return res.status(400).json({ message: 'Send between 1 and 500 rows' });
    }
    const records = [];
    for (const [i, row] of rows.entries()) {
      const { data, error } = validate(row ?? {});
      // +2: the file's first line is the header
      if (error) return res.status(400).json({ message: `Row ${i + 2}: ${error}` });
      records.push({ ...data, user_id: req.user.id });
    }
    const { error } = await table().insert(records);
    if (error) throw error;
    res.status(201).json({ imported: records.length });
  } catch (err) {
    fail(res, err);
  }
};

exports.get = async (req, res) => {
  try {
    if (!UUID.test(req.params.id)) return notFound(res);
    const { data, error } = await table().select('*').eq('id', req.params.id).eq('user_id', req.user.id).maybeSingle();
    if (error) throw error;
    data ? res.json(data) : notFound(res);
  } catch (err) {
    fail(res, err);
  }
};

exports.create = async (req, res) => {
  try {
    const { data: fields, error: invalid } = validate(req.body);
    if (invalid) return res.status(400).json({ message: invalid });
    const { data, error } = await table().insert({ ...fields, user_id: req.user.id }).select().single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    fail(res, err);
  }
};

exports.update = async (req, res) => {
  try {
    if (!UUID.test(req.params.id)) return notFound(res);
    const { data: fields, error: invalid } = validate(req.body);
    if (invalid) return res.status(400).json({ message: invalid });
    const { data, error } = await table().update(fields).eq('id', req.params.id).eq('user_id', req.user.id).select().maybeSingle();
    if (error) throw error;
    data ? res.json(data) : notFound(res);
  } catch (err) {
    fail(res, err);
  }
};

exports.remove = async (req, res) => {
  try {
    if (!UUID.test(req.params.id)) return notFound(res);
    const { data, error } = await table().delete().eq('id', req.params.id).eq('user_id', req.user.id).select().maybeSingle();
    if (error) throw error;
    data ? res.json({ message: 'Expense deleted' }) : notFound(res);
  } catch (err) {
    fail(res, err);
  }
};
