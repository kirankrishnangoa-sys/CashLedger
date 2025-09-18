const express = require('express');
const router = express.Router();
const categoryService = require('../services/categoryService');
const { requireUser } = require('./middlewares/auth');

// Description: Get all categories
// Endpoint: GET /api/categories
// Request: { type?: "income" | "expense" }
// Response: { categories: Category[] }
router.get('/', requireUser(), async (req, res) => {
  try {
    const { type } = req.query;

    let categories;
    if (type) {
      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({
          error: 'Invalid category type. Must be "income" or "expense"'
        });
      }
      categories = await categoryService.getCategoriesByType(type);
    } else {
      categories = await categoryService.getAllCategories();
    }

    res.status(200).json({ categories });
  } catch (error) {
    console.error('❌ Error in GET /api/categories:', error.message);
    console.error(error.stack);
    res.status(500).json({ error: error.message });
  }
});

// Description: Get category by ID
// Endpoint: GET /api/categories/:id
// Request: {}
// Response: { category: Category }
router.get('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Category ID is required' });
    }

    const category = await categoryService.getCategoryById(id);
    res.status(200).json({ category });
  } catch (error) {
    console.error('❌ Error in GET /api/categories/:id:', error.message);
    console.error(error.stack);

    if (error.message === 'Category not found') {
      return res.status(404).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
  }
});

// Description: Create a new category
// Endpoint: POST /api/categories
// Request: { name: string, type: "income" | "expense", icon: string, color: string }
// Response: { category: Category }
router.post('/', requireUser(), async (req, res) => {
  try {
    const { name, type, icon, color } = req.body;

    // Validate required fields
    if (!name || !type || !icon || !color) {
      return res.status(400).json({
        error: 'Missing required fields. Name, type, icon, and color are required.'
      });
    }

    // Validate type
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({
        error: 'Invalid category type. Must be "income" or "expense"'
      });
    }

    // Validate color format
    if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
      return res.status(400).json({
        error: 'Invalid color format. Must be a hex color code (e.g., #FF0000)'
      });
    }

    const categoryData = {
      name: name.trim(),
      type,
      icon: icon.trim(),
      color: color.trim(),
      isDefault: false, // User-created categories are not default
    };

    const category = await categoryService.createCategory(categoryData);
    res.status(201).json({ category });
  } catch (error) {
    console.error('❌ Error in POST /api/categories:', error.message);
    console.error(error.stack);
    res.status(400).json({ error: error.message });
  }
});

// Description: Update an existing category
// Endpoint: PUT /api/categories/:id
// Request: { name?: string, icon?: string, color?: string }
// Response: { category: Category }
router.put('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon, color } = req.body;

    if (!id) {
      return res.status(400).json({ error: 'Category ID is required' });
    }

    // Build update object with only provided fields
    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (icon !== undefined) updateData.icon = icon.trim();
    if (color !== undefined) {
      // Validate color format if provided
      if (!/^#[0-9A-Fa-f]{6}$/.test(color)) {
        return res.status(400).json({
          error: 'Invalid color format. Must be a hex color code (e.g., #FF0000)'
        });
      }
      updateData.color = color.trim();
    }

    // Check if there's anything to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: 'No valid fields provided for update'
      });
    }

    const category = await categoryService.updateCategory(id, updateData);
    res.status(200).json({ category });
  } catch (error) {
    console.error('❌ Error in PUT /api/categories/:id:', error.message);
    console.error(error.stack);

    if (error.message === 'Category not found') {
      return res.status(404).json({ error: error.message });
    }

    res.status(400).json({ error: error.message });
  }
});

// Description: Delete a category
// Endpoint: DELETE /api/categories/:id
// Request: {}
// Response: { message: string, category: Category }
router.delete('/:id', requireUser(), async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ error: 'Category ID is required' });
    }

    const deletedCategory = await categoryService.deleteCategory(id);
    res.status(200).json({
      message: 'Category deleted successfully',
      category: deletedCategory
    });
  } catch (error) {
    console.error('❌ Error in DELETE /api/categories/:id:', error.message);
    console.error(error.stack);

    if (error.message === 'Category not found') {
      return res.status(404).json({ error: error.message });
    }

    if (error.message === 'Cannot delete default categories') {
      return res.status(403).json({ error: error.message });
    }

    res.status(400).json({ error: error.message });
  }
});

module.exports = router;