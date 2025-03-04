const express = require('express');
const router = express.Router();
const { isAuthenticated, isCoach, isAdmin, isCoachOrAdmin } = require('../middleware/auth');

/**
 * @route   GET /api/plans
 * @desc    Get all public plans
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const plans = [
      {
        id: '1',
        title: 'Beginner Strength Training',
        type: 'workout',
        description: 'A 4-week program designed for beginners to build foundational strength.',
        difficulty: 'beginner',
        duration: 4, // weeks
        createdBy: {
          id: '101',
          name: 'Coach Sarah',
          profilePicture: 'https://example.com/coach-sarah.jpg'
        },
        price: 29.99,
        rating: 4.7,
        reviewCount: 42,
        isPublic: true,
        tags: ['strength', 'beginner', 'full body']
      },
      {
        id: '2',
        title: 'Intermediate Hypertrophy Program',
        type: 'workout',
        description: 'An 8-week program focused on muscle growth for intermediate lifters.',
        difficulty: 'intermediate',
        duration: 8, // weeks
        createdBy: {
          id: '102',
          name: 'Coach Mike',
          profilePicture: 'https://example.com/coach-mike.jpg'
        },
        price: 49.99,
        rating: 4.8,
        reviewCount: 78,
        isPublic: true,
        tags: ['hypertrophy', 'intermediate', 'muscle growth']
      },
      {
        id: '3',
        title: 'Clean Eating Meal Plan',
        type: 'diet',
        description: 'A 30-day meal plan focused on whole, unprocessed foods.',
        difficulty: 'beginner',
        duration: 4, // weeks
        createdBy: {
          id: '103',
          name: 'Nutritionist Emma',
          profilePicture: 'https://example.com/nutritionist-emma.jpg'
        },
        price: 39.99,
        rating: 4.6,
        reviewCount: 56,
        isPublic: true,
        tags: ['nutrition', 'clean eating', 'meal plan']
      },
      {
        id: '4',
        title: 'High-Protein Weight Loss Plan',
        type: 'diet',
        description: 'A 6-week meal plan designed for fat loss while preserving muscle mass.',
        difficulty: 'intermediate',
        duration: 6, // weeks
        createdBy: {
          id: '104',
          name: 'Nutritionist David',
          profilePicture: 'https://example.com/nutritionist-david.jpg'
        },
        price: 44.99,
        rating: 4.5,
        reviewCount: 63,
        isPublic: true,
        tags: ['nutrition', 'weight loss', 'high protein']
      },
      {
        id: '5',
        title: 'Total Body Transformation',
        type: 'combined',
        description: 'A comprehensive 12-week program combining workouts and nutrition for total body transformation.',
        difficulty: 'intermediate',
        duration: 12, // weeks
        createdBy: {
          id: '105',
          name: 'Coach Jennifer',
          profilePicture: 'https://example.com/coach-jennifer.jpg'
        },
        price: 79.99,
        rating: 4.9,
        reviewCount: 124,
        isPublic: true,
        tags: ['transformation', 'workout', 'nutrition', 'comprehensive']
      }
    ];
    
    res.json({ plans });
  } catch (err) {
    console.error('Error fetching plans:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/plans/:id
 * @desc    Get plan by ID
 * @access  Public for public plans, Private for private plans
 */
router.get('/:id', async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const plans = {
      '1': {
        id: '1',
        title: 'Beginner Strength Training',
        type: 'workout',
        description: 'A 4-week program designed for beginners to build foundational strength.',
        difficulty: 'beginner',
        duration: 4, // weeks
        createdBy: {
          id: '101',
          name: 'Coach Sarah',
          profilePicture: 'https://example.com/coach-sarah.jpg'
        },
        price: 29.99,
        rating: 4.7,
        reviewCount: 42,
        isPublic: true,
        tags: ['strength', 'beginner', 'full body'],
        workoutPlan: {
          days: [
            {
              name: 'Day 1: Full Body',
              exercises: [
                { name: 'Squats', sets: 3, reps: 10, rest: 90 },
                { name: 'Push-ups', sets: 3, reps: 10, rest: 90 },
                { name: 'Dumbbell Rows', sets: 3, reps: 10, rest: 90 },
                { name: 'Plank', sets: 3, duration: '30 seconds', rest: 60 }
              ]
            },
            {
              name: 'Day 2: Rest or Light Cardio',
              description: 'Rest day or 20-30 minutes of light cardio like walking or cycling.'
            },
            {
              name: 'Day 3: Full Body',
              exercises: [
                { name: 'Lunges', sets: 3, reps: 10, rest: 90 },
                { name: 'Dumbbell Shoulder Press', sets: 3, reps: 10, rest: 90 },
                { name: 'Lat Pulldowns', sets: 3, reps: 10, rest: 90 },
                { name: 'Russian Twists', sets: 3, reps: 15, rest: 60 }
              ]
            },
            {
              name: 'Day 4: Rest',
              description: 'Complete rest day to allow for recovery.'
            },
            {
              name: 'Day 5: Full Body',
              exercises: [
                { name: 'Deadlifts', sets: 3, reps: 8, rest: 120 },
                { name: 'Bench Press', sets: 3, reps: 10, rest: 90 },
                { name: 'Pull-ups or Assisted Pull-ups', sets: 3, reps: 8, rest: 90 },
                { name: 'Bicycle Crunches', sets: 3, reps: 15, rest: 60 }
              ]
            },
            {
              name: 'Day 6: Active Recovery',
              description: 'Light activity such as walking, yoga, or stretching.'
            },
            {
              name: 'Day 7: Rest',
              description: 'Complete rest day to allow for recovery.'
            }
          ]
        }
      },
      '2': {
        id: '2',
        title: 'Intermediate Hypertrophy Program',
        type: 'workout',
        description: 'An 8-week program focused on muscle growth for intermediate lifters.',
        difficulty: 'intermediate',
        duration: 8, // weeks
        createdBy: {
          id: '102',
          name: 'Coach Mike',
          profilePicture: 'https://example.com/coach-mike.jpg'
        },
        price: 49.99,
        rating: 4.8,
        reviewCount: 78,
        isPublic: true,
        tags: ['hypertrophy', 'intermediate', 'muscle growth'],
        workoutPlan: {
          days: [
            {
              name: 'Day 1: Chest and Triceps',
              exercises: [
                { name: 'Bench Press', sets: 4, reps: '8-10', rest: 90 },
                { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', rest: 90 },
                { name: 'Cable Flyes', sets: 3, reps: '12-15', rest: 60 },
                { name: 'Tricep Pushdowns', sets: 3, reps: '10-12', rest: 60 },
                { name: 'Overhead Tricep Extensions', sets: 3, reps: '10-12', rest: 60 }
              ]
            },
            {
              name: 'Day 2: Back and Biceps',
              exercises: [
                { name: 'Deadlifts', sets: 4, reps: '6-8', rest: 120 },
                { name: 'Pull-ups', sets: 3, reps: '8-10', rest: 90 },
                { name: 'Seated Rows', sets: 3, reps: '10-12', rest: 90 },
                { name: 'Barbell Curls', sets: 3, reps: '10-12', rest: 60 },
                { name: 'Hammer Curls', sets: 3, reps: '10-12', rest: 60 }
              ]
            },
            {
              name: 'Day 3: Rest or Light Cardio',
              description: 'Rest day or 20-30 minutes of light cardio.'
            },
            {
              name: 'Day 4: Legs',
              exercises: [
                { name: 'Squats', sets: 4, reps: '8-10', rest: 120 },
                { name: 'Romanian Deadlifts', sets: 3, reps: '10-12', rest: 90 },
                { name: 'Leg Press', sets: 3, reps: '10-12', rest: 90 },
                { name: 'Leg Extensions', sets: 3, reps: '12-15', rest: 60 },
                { name: 'Leg Curls', sets: 3, reps: '12-15', rest: 60 },
                { name: 'Calf Raises', sets: 4, reps: '15-20', rest: 60 }
              ]
            },
            {
              name: 'Day 5: Shoulders and Abs',
              exercises: [
                { name: 'Overhead Press', sets: 4, reps: '8-10', rest: 90 },
                { name: 'Lateral Raises', sets: 3, reps: '12-15', rest: 60 },
                { name: 'Face Pulls', sets: 3, reps: '12-15', rest: 60 },
                { name: 'Shrugs', sets: 3, reps: '12-15', rest: 60 },
                { name: 'Hanging Leg Raises', sets: 3, reps: '12-15', rest: 60 },
                { name: 'Cable Crunches', sets: 3, reps: '12-15', rest: 60 }
              ]
            },
            {
              name: 'Day 6: Rest',
              description: 'Complete rest day to allow for recovery.'
            },
            {
              name: 'Day 7: Rest',
              description: 'Complete rest day to allow for recovery.'
            }
          ]
        }
      },
      '3': {
        id: '3',
        title: 'Clean Eating Meal Plan',
        type: 'diet',
        description: 'A 30-day meal plan focused on whole, unprocessed foods.',
        difficulty: 'beginner',
        duration: 4, // weeks
        createdBy: {
          id: '103',
          name: 'Nutritionist Emma',
          profilePicture: 'https://example.com/nutritionist-emma.jpg'
        },
        price: 39.99,
        rating: 4.6,
        reviewCount: 56,
        isPublic: true,
        tags: ['nutrition', 'clean eating', 'meal plan'],
        dietPlan: {
          days: [
            {
              name: 'Day 1',
              meals: [
                {
                  name: 'Breakfast',
                  time: '08:00',
                  foods: [
                    { name: 'Greek Yogurt', amount: '1 cup' },
                    { name: 'Mixed Berries', amount: '1/2 cup' },
                    { name: 'Honey', amount: '1 tsp' },
                    { name: 'Almonds', amount: '1 tbsp, chopped' }
                  ]
                },
                {
                  name: 'Snack',
                  time: '10:30',
                  foods: [
                    { name: 'Apple', amount: '1 medium' },
                    { name: 'Almond Butter', amount: '1 tbsp' }
                  ]
                },
                {
                  name: 'Lunch',
                  time: '13:00',
                  foods: [
                    { name: 'Grilled Chicken Breast', amount: '4 oz' },
                    { name: 'Quinoa', amount: '1/2 cup, cooked' },
                    { name: 'Mixed Vegetables', amount: '1 cup, steamed' },
                    { name: 'Olive Oil', amount: '1 tsp' },
                    { name: 'Lemon Juice', amount: 'to taste' }
                  ]
                },
                {
                  name: 'Snack',
                  time: '16:00',
                  foods: [
                    { name: 'Carrot Sticks', amount: '1 cup' },
                    { name: 'Hummus', amount: '2 tbsp' }
                  ]
                },
                {
                  name: 'Dinner',
                  time: '19:00',
                  foods: [
                    { name: 'Baked Salmon', amount: '4 oz' },
                    { name: 'Sweet Potato', amount: '1 medium, baked' },
                    { name: 'Broccoli', amount: '1 cup, steamed' },
                    { name: 'Olive Oil', amount: '1 tsp' }
                  ]
                }
              ]
            }
            // Additional days would be included in a real implementation
          ],
          guidelines: [
            'Focus on whole, unprocessed foods',
            'Drink at least 8 glasses of water daily',
            'Limit added sugars and artificial ingredients',
            'Prepare meals at home when possible',
            'Read food labels and avoid ingredients you cannot pronounce'
          ],
          groceryList: {
            proteins: ['Chicken breast', 'Salmon', 'Greek yogurt', 'Eggs', 'Tofu'],
            carbs: ['Quinoa', 'Sweet potatoes', 'Brown rice', 'Oats', 'Fruits'],
            fats: ['Avocados', 'Olive oil', 'Nuts', 'Seeds'],
            vegetables: ['Broccoli', 'Spinach', 'Carrots', 'Bell peppers', 'Zucchini'],
            other: ['Herbs and spices', 'Lemons', 'Garlic', 'Honey']
          }
        }
      },
      '4': {
        id: '4',
        title: 'High-Protein Weight Loss Plan',
        type: 'diet',
        description: 'A 6-week meal plan designed for fat loss while preserving muscle mass.',
        difficulty: 'intermediate',
        duration: 6, // weeks
        createdBy: {
          id: '104',
          name: 'Nutritionist David',
          profilePicture: 'https://example.com/nutritionist-david.jpg'
        },
        price: 44.99,
        rating: 4.5,
        reviewCount: 63,
        isPublic: true,
        tags: ['nutrition', 'weight loss', 'high protein'],
        dietPlan: {
          days: [
            {
              name: 'Day 1',
              meals: [
                {
                  name: 'Breakfast',
                  time: '07:30',
                  foods: [
                    { name: 'Egg Whites', amount: '4' },
                    { name: 'Whole Egg', amount: '1' },
                    { name: 'Spinach', amount: '1 cup' },
                    { name: 'Bell Peppers', amount: '1/4 cup, diced' },
                    { name: 'Ezekiel Bread', amount: '1 slice, toasted' }
                  ],
                  macros: { protein: 25, carbs: 15, fat: 10, calories: 250 }
                },
                {
                  name: 'Snack',
                  time: '10:30',
                  foods: [
                    { name: 'Protein Shake', amount: '1 scoop' },
                    { name: 'Berries', amount: '1/2 cup' }
                  ],
                  macros: { protein: 25, carbs: 10, fat: 2, calories: 160 }
                },
                {
                  name: 'Lunch',
                  time: '13:00',
                  foods: [
                    { name: 'Grilled Chicken Breast', amount: '5 oz' },
                    { name: 'Brown Rice', amount: '1/3 cup, cooked' },
                    { name: 'Broccoli', amount: '1 cup, steamed' },
                    { name: 'Olive Oil', amount: '1 tsp' }
                  ],
                  macros: { protein: 35, carbs: 25, fat: 8, calories: 320 }
                },
                {
                  name: 'Snack',
                  time: '16:00',
                  foods: [
                    { name: 'Greek Yogurt', amount: '3/4 cup' },
                    { name: 'Almonds', amount: '10' }
                  ],
                  macros: { protein: 18, carbs: 6, fat: 8, calories: 170 }
                },
                {
                  name: 'Dinner',
                  time: '19:00',
                  foods: [
                    { name: 'Lean Ground Turkey', amount: '4 oz' },
                    { name: 'Sweet Potato', amount: '1/2 medium' },
                    { name: 'Green Beans', amount: '1 cup' },
                    { name: 'Avocado', amount: '1/4' }
                  ],
                  macros: { protein: 28, carbs: 25, fat: 12, calories: 320 }
                }
              ]
            }
            // Additional days would be included in a real implementation
          ],
          guidelines: [
            'Aim for 1.5-2g of protein per kg of body weight daily',
            'Keep carbohydrates moderate and focus on complex sources',
            'Include healthy fats in moderation',
            'Drink at least 3-4 liters of water daily',
            'Time carbohydrates around workouts for optimal performance'
          ],
          macroTargets: {
            protein: '40%',
            carbs: '30%',
            fat: '30%'
          }
        }
      },
      '5': {
        id: '5',
        title: 'Total Body Transformation',
        type: 'combined',
        description: 'A comprehensive 12-week program combining workouts and nutrition for total body transformation.',
        difficulty: 'intermediate',
        duration: 12, // weeks
        createdBy: {
          id: '105',
          name: 'Coach Jennifer',
          profilePicture: 'https://example.com/coach-jennifer.jpg'
        },
        price: 79.99,
        rating: 4.9,
        reviewCount: 124,
        isPublic: true,
        tags: ['transformation', 'workout', 'nutrition', 'comprehensive'],
        workoutPlan: {
          // Similar structure to the workout plans above
          phases: [
            {
              name: 'Phase 1: Foundation (Weeks 1-4)',
              focus: 'Building base strength and conditioning',
              days: [
                // Workout days would be defined here
              ]
            },
            {
              name: 'Phase 2: Progression (Weeks 5-8)',
              focus: 'Increasing intensity and volume',
              days: [
                // Workout days would be defined here
              ]
            },
            {
              name: 'Phase 3: Transformation (Weeks 9-12)',
              focus: 'Peak intensity and specialized training',
              days: [
                // Workout days would be defined here
              ]
            }
          ]
        },
        dietPlan: {
          // Similar structure to the diet plans above
          phases: [
            {
              name: 'Phase 1: Reset (Weeks 1-4)',
              focus: 'Establishing healthy eating patterns',
              days: [
                // Meal plans would be defined here
              ]
            },
            {
              name: 'Phase 2: Accelerate (Weeks 5-8)',
              focus: 'Optimizing macros for fat loss and muscle preservation',
              days: [
                // Meal plans would be defined here
              ]
            },
            {
              name: 'Phase 3: Sustain (Weeks 9-12)',
              focus: 'Fine-tuning nutrition for maximum results',
              days: [
                // Meal plans would be defined here
              ]
            }
          ]
        }
      }
    };
    
    const plan = plans[req.params.id];
    
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }
    
    // If plan is not public, check if user is authorized to view it
    if (!plan.isPublic) {
      // In a real implementation, check if user is authenticated and has purchased the plan
      // or if the user is the creator of the plan
      if (!req.isAuthenticated()) {
        return res.status(403).json({ message: 'This plan is not public' });
      }
    }
    
    res.json({ plan });
  } catch (err) {
    console.error('Error fetching plan:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/plans/type/:type
 * @desc    Get plans by type (workout, diet, combined)
 * @access  Public
 */
router.get('/type/:type', async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const allPlans = [
      {
        id: '1',
        title: 'Beginner Strength Training',
        type: 'workout',
        description: 'A 4-week program designed for beginners to build foundational strength.',
        difficulty: 'beginner',
        duration: 4, // weeks
        createdBy: {
          id: '101',
          name: 'Coach Sarah',
          profilePicture: 'https://example.com/coach-sarah.jpg'
        },
        price: 29.99,
        rating: 4.7,
        reviewCount: 42,
        isPublic: true,
        tags: ['strength', 'beginner', 'full body']
      },
      {
        id: '2',
        title: 'Intermediate Hypertrophy Program',
        type: 'workout',
        description: 'An 8-week program focused on muscle growth for intermediate lifters.',
        difficulty: 'intermediate',
        duration: 8, // weeks
        createdBy: {
          id: '102',
          name: 'Coach Mike',
          profilePicture: 'https://example.com/coach-mike.jpg'
        },
        price: 49.99,
        rating: 4.8,
        reviewCount: 78,
        isPublic: true,
        tags: ['hypertrophy', 'intermediate', 'muscle growth']
      },
      {
        id: '3',
        title: 'Clean Eating Meal Plan',
        type: 'diet',
        description: 'A 30-day meal plan focused on whole, unprocessed foods.',
        difficulty: 'beginner',
        duration: 4, // weeks
        createdBy: {
          id: '103',
          name: 'Nutritionist Emma',
          profilePicture: 'https://example.com/nutritionist-emma.jpg'
        },
        price: 39.99,
        rating: 4.6,
        reviewCount: 56,
        isPublic: true,
        tags: ['nutrition', 'clean eating', 'meal plan']
      },
      {
        id: '4',
        title: 'High-Protein Weight Loss Plan',
        type: 'diet',
        description: 'A 6-week meal plan designed for fat loss while preserving muscle mass.',
        difficulty: 'intermediate',
        duration: 6, // weeks
        createdBy: {
          id: '104',
          name: 'Nutritionist David',
          profilePicture: 'https://example.com/nutritionist-david.jpg'
        },
        price: 44.99,
        rating: 4.5,
        reviewCount: 63,
        isPublic: true,
        tags: ['nutrition', 'weight loss', 'high protein']
      },
      {
        id: '5',
        title: 'Total Body Transformation',
        type: 'combined',
        description: 'A comprehensive 12-week program combining workouts and nutrition for total body transformation.',
        difficulty: 'intermediate',
        duration: 12, // weeks
        createdBy: {
          id: '105',
          name: 'Coach Jennifer',
          profilePicture: 'https://example.com/coach-jennifer.jpg'
        },
        price: 79.99,
        rating: 4.9,
        reviewCount: 124,
        isPublic: true,
        tags: ['transformation', 'workout', 'nutrition', 'comprehensive']
      }
    ];
    
    const plans = allPlans.filter(plan => plan.type === req.params.type && plan.isPublic);
    
    res.json({ plans });
  } catch (err) {
    console.error('Error fetching plans by type:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/plans
 * @desc    Create a new plan
 * @access  Private (Coach only)
 */
router.post('/', isAuthenticated, isCoach, async (req, res) => {
  try {
    // In a real implementation, this would save to a database
    // For now, we'll return a mock response
    
    // Create a new plan object from request body
    const newPlan = {
      id: Date.now().toString(), // Generate a unique ID
      ...req.body,
      createdBy: {
        id: req.user.id,
        name: req.user.name,
        profilePicture: req.user.profilePicture || 'https://example.com/default-profile.jpg'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    res.status(201).json({
      message: 'Plan created successfully',
      plan: newPlan
    });
  } catch (err) {
    console.error('Error creating plan:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   PUT /api/plans/:id
 * @desc    Update a plan
 * @access  Private (Coach only, own plans)
 */
router.put('/:id', isAuthenticated, isCoach, async (req, res) => {
  try {
    // In a real implementation, this would update in a database
    // For now, we'll return a mock response
    
    // Mock plan to update
    const plan = {
      id: req.params.id,
      title: 'Beginner Strength Training',
      type: 'workout',
      description: 'A 4-week program designed for beginners to build foundational strength.',
      difficulty: 'beginner',
      duration: 4,
      createdBy: {
        id: req.user.id, // Assuming this is the user's plan
        name: 'Coach Sarah',
        profilePicture: 'https://example.com/coach-sarah.jpg'
      },
      price: 29.99,
      rating: 4.7,
      reviewCount: 42,
      isPublic: true,
      tags: ['strength', 'beginner', 'full body'],
      createdAt: new Date(Date.now() - 1000000),
      updatedAt: new Date(Date.now() - 500000)
    };
    
    // Check if plan exists
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }
    
    // Check if user is the creator of the plan
    if (plan.createdBy.id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this plan' });
    }
    
    // Update plan with request body
    const updatedPlan = {
      ...plan,
      ...req.body,
      createdBy: plan.createdBy, // Preserve original creator
      updatedAt: new Date()
    };
    
    res.json({
      message: 'Plan updated successfully',
      plan: updatedPlan
    });
  } catch (err) {
    console.error('Error updating plan:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   DELETE /api/plans/:id
 * @desc    Delete a plan
 * @access  Private (Coach only, own plans)
 */
router.delete('/:id', isAuthenticated, isCoach, async (req, res) => {
  try {
    // In a real implementation, this would delete from a database
    // For now, we'll return a mock response
    
    // Mock plan to delete
    const plan = {
      id: req.params.id,
      createdBy: {
        id: req.user.id // Assuming this is the user's plan
      }
    };
    
    // Check if plan exists
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }
    
    // Check if user is the creator of the plan
    if (plan.createdBy.id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this plan' });
    }
    
    res.json({ message: 'Plan deleted successfully' });
  } catch (err) {
    console.error('Error deleting plan:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
