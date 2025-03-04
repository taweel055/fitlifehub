const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin, isCoachOrAdmin } = require('../middleware/auth');

/**
 * @route   GET /api/foods
 * @desc    Get all foods
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const foods = [
      {
        id: '1',
        name: 'Grilled Chicken Breast',
        category: 'protein',
        calories: 165,
        protein: 31,
        carbs: 0,
        fat: 3.6,
        fiber: 0,
        image: 'https://example.com/chicken.jpg',
        description: 'Lean protein source, perfect for muscle building and recovery.'
      },
      {
        id: '2',
        name: 'Brown Rice',
        category: 'carbs',
        calories: 216,
        protein: 5,
        carbs: 45,
        fat: 1.8,
        fiber: 3.5,
        image: 'https://example.com/rice.jpg',
        description: 'Complex carbohydrate source, provides sustained energy.'
      },
      {
        id: '3',
        name: 'Avocado',
        category: 'fat',
        calories: 240,
        protein: 3,
        carbs: 12,
        fat: 22,
        fiber: 10,
        image: 'https://example.com/avocado.jpg',
        description: 'Healthy fat source, rich in vitamins and minerals.'
      },
      {
        id: '4',
        name: 'Broccoli',
        category: 'vegetable',
        calories: 55,
        protein: 3.7,
        carbs: 11.2,
        fat: 0.6,
        fiber: 5.1,
        image: 'https://example.com/broccoli.jpg',
        description: 'Nutrient-dense vegetable, high in fiber and vitamins.'
      },
      {
        id: '5',
        name: 'Salmon',
        category: 'protein',
        calories: 208,
        protein: 20,
        carbs: 0,
        fat: 13,
        fiber: 0,
        image: 'https://example.com/salmon.jpg',
        description: 'Rich in omega-3 fatty acids and high-quality protein.'
      }
    ];
    
    res.json({ foods });
  } catch (err) {
    console.error('Error fetching foods:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/foods/:id
 * @desc    Get food by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const foods = {
      '1': {
        id: '1',
        name: 'Grilled Chicken Breast',
        category: 'protein',
        calories: 165,
        protein: 31,
        carbs: 0,
        fat: 3.6,
        fiber: 0,
        image: 'https://example.com/chicken.jpg',
        description: 'Lean protein source, perfect for muscle building and recovery.',
        preparation: 'Grill chicken breast for 6-8 minutes per side until internal temperature reaches 165°F (74°C).',
        nutritionalBenefits: 'High in protein, low in fat, contains essential amino acids for muscle repair and growth.',
        servingSize: '100g',
        alternatives: ['Turkey breast', 'Tofu', 'Tempeh']
      },
      '2': {
        id: '2',
        name: 'Brown Rice',
        category: 'carbs',
        calories: 216,
        protein: 5,
        carbs: 45,
        fat: 1.8,
        fiber: 3.5,
        image: 'https://example.com/rice.jpg',
        description: 'Complex carbohydrate source, provides sustained energy.',
        preparation: 'Rinse rice, add 1 part rice to 2 parts water, bring to boil, then simmer for 45 minutes.',
        nutritionalBenefits: 'Rich in fiber, vitamins, and minerals. Provides sustained energy release.',
        servingSize: '100g (cooked)',
        alternatives: ['Quinoa', 'Barley', 'Farro']
      },
      '3': {
        id: '3',
        name: 'Avocado',
        category: 'fat',
        calories: 240,
        protein: 3,
        carbs: 12,
        fat: 22,
        fiber: 10,
        image: 'https://example.com/avocado.jpg',
        description: 'Healthy fat source, rich in vitamins and minerals.',
        preparation: 'Cut in half, remove pit, and scoop out flesh or slice.',
        nutritionalBenefits: 'Rich in monounsaturated fats, potassium, and vitamins E, K, and B.',
        servingSize: '1 medium avocado',
        alternatives: ['Olive oil', 'Nuts', 'Seeds']
      },
      '4': {
        id: '4',
        name: 'Broccoli',
        category: 'vegetable',
        calories: 55,
        protein: 3.7,
        carbs: 11.2,
        fat: 0.6,
        fiber: 5.1,
        image: 'https://example.com/broccoli.jpg',
        description: 'Nutrient-dense vegetable, high in fiber and vitamins.',
        preparation: 'Steam for 5-7 minutes until tender but still crisp.',
        nutritionalBenefits: 'High in vitamins C and K, folate, and antioxidants. Supports immune function and bone health.',
        servingSize: '100g',
        alternatives: ['Cauliflower', 'Brussels sprouts', 'Kale']
      },
      '5': {
        id: '5',
        name: 'Salmon',
        category: 'protein',
        calories: 208,
        protein: 20,
        carbs: 0,
        fat: 13,
        fiber: 0,
        image: 'https://example.com/salmon.jpg',
        description: 'Rich in omega-3 fatty acids and high-quality protein.',
        preparation: 'Bake at 375°F (190°C) for 15-20 minutes until it flakes easily with a fork.',
        nutritionalBenefits: 'High in omega-3 fatty acids, protein, B vitamins, and potassium. Supports heart and brain health.',
        servingSize: '100g',
        alternatives: ['Trout', 'Mackerel', 'Sardines']
      }
    };
    
    const food = foods[req.params.id];
    
    if (!food) {
      return res.status(404).json({ message: 'Food not found' });
    }
    
    res.json({ food });
  } catch (err) {
    console.error('Error fetching food:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/foods/category/:category
 * @desc    Get foods by category
 * @access  Public
 */
router.get('/category/:category', async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const categories = {
      'protein': [
        {
          id: '1',
          name: 'Grilled Chicken Breast',
          category: 'protein',
          calories: 165,
          protein: 31,
          carbs: 0,
          fat: 3.6,
          fiber: 0,
          image: 'https://example.com/chicken.jpg',
          description: 'Lean protein source, perfect for muscle building and recovery.'
        },
        {
          id: '5',
          name: 'Salmon',
          category: 'protein',
          calories: 208,
          protein: 20,
          carbs: 0,
          fat: 13,
          fiber: 0,
          image: 'https://example.com/salmon.jpg',
          description: 'Rich in omega-3 fatty acids and high-quality protein.'
        }
      ],
      'carbs': [
        {
          id: '2',
          name: 'Brown Rice',
          category: 'carbs',
          calories: 216,
          protein: 5,
          carbs: 45,
          fat: 1.8,
          fiber: 3.5,
          image: 'https://example.com/rice.jpg',
          description: 'Complex carbohydrate source, provides sustained energy.'
        }
      ],
      'fat': [
        {
          id: '3',
          name: 'Avocado',
          category: 'fat',
          calories: 240,
          protein: 3,
          carbs: 12,
          fat: 22,
          fiber: 10,
          image: 'https://example.com/avocado.jpg',
          description: 'Healthy fat source, rich in vitamins and minerals.'
        }
      ],
      'vegetable': [
        {
          id: '4',
          name: 'Broccoli',
          category: 'vegetable',
          calories: 55,
          protein: 3.7,
          carbs: 11.2,
          fat: 0.6,
          fiber: 5.1,
          image: 'https://example.com/broccoli.jpg',
          description: 'Nutrient-dense vegetable, high in fiber and vitamins.'
        }
      ]
    };
    
    const foods = categories[req.params.category] || [];
    
    res.json({ foods });
  } catch (err) {
    console.error('Error fetching foods by category:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/foods/search/:query
 * @desc    Search foods by name
 * @access  Public
 */
router.get('/search/:query', async (req, res) => {
  try {
    // In a real implementation, this would search in a database
    // For now, we'll return a mock response
    const allFoods = [
      {
        id: '1',
        name: 'Grilled Chicken Breast',
        category: 'protein',
        calories: 165,
        protein: 31,
        carbs: 0,
        fat: 3.6,
        fiber: 0,
        image: 'https://example.com/chicken.jpg',
        description: 'Lean protein source, perfect for muscle building and recovery.'
      },
      {
        id: '2',
        name: 'Brown Rice',
        category: 'carbs',
        calories: 216,
        protein: 5,
        carbs: 45,
        fat: 1.8,
        fiber: 3.5,
        image: 'https://example.com/rice.jpg',
        description: 'Complex carbohydrate source, provides sustained energy.'
      },
      {
        id: '3',
        name: 'Avocado',
        category: 'fat',
        calories: 240,
        protein: 3,
        carbs: 12,
        fat: 22,
        fiber: 10,
        image: 'https://example.com/avocado.jpg',
        description: 'Healthy fat source, rich in vitamins and minerals.'
      },
      {
        id: '4',
        name: 'Broccoli',
        category: 'vegetable',
        calories: 55,
        protein: 3.7,
        carbs: 11.2,
        fat: 0.6,
        fiber: 5.1,
        image: 'https://example.com/broccoli.jpg',
        description: 'Nutrient-dense vegetable, high in fiber and vitamins.'
      },
      {
        id: '5',
        name: 'Salmon',
        category: 'protein',
        calories: 208,
        protein: 20,
        carbs: 0,
        fat: 13,
        fiber: 0,
        image: 'https://example.com/salmon.jpg',
        description: 'Rich in omega-3 fatty acids and high-quality protein.'
      }
    ];
    
    const query = req.params.query.toLowerCase();
    const foods = allFoods.filter(food => 
      food.name.toLowerCase().includes(query) || 
      food.description.toLowerCase().includes(query) ||
      food.category.toLowerCase().includes(query)
    );
    
    res.json({ foods });
  } catch (err) {
    console.error('Error searching foods:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
