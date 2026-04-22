import express from 'express';
import Quotation from '../models/Quotation.js';
import Customer from '../models/Customer.js';
import Project from '../models/Project.js';
import Item from '../models/Item.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const query = String(req.query.q || '').trim();
  if (!query) return res.json({ quotations: [], customers: [], projects: [], items: [] });

  try {
    const regex = new RegExp(query, 'i');

    const [quotations, customers, projects, items] = await Promise.all([
      Quotation.find({ $or: [{ quoteId: regex }, { customerName: regex }] }).limit(5),
      Customer.find({ name: regex }).limit(5),
      Project.find({ projectName: regex }).limit(5),
      Item.find({ name: regex }).limit(5),
    ]);

    res.json({
      quotations,
      customers,
      projects,
      items,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
