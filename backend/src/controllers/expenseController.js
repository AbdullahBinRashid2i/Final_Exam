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
    let query = table().select('*').eq('user_id', req.user.id).order('date', { ascending: false }).order('created_at', { ascending: false });
    if (req.query.category) query = query.eq('category', req.query.category);
    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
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
