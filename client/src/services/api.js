import axios from 'axios';

// Create an axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to add the auth token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 Unauthorized errors (token expired or invalid)
    if (error.response && error.response.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    // Handle 403 Forbidden errors (insufficient permissions)
    if (error.response && error.response.status === 403) {
      console.error('Permission denied:', error.response.data);
    }
    
    // Handle network errors
    if (error.message === 'Network Error') {
      console.error('Network error. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

// Mock API functions for development without a backend
const mockApi = {
  // Auth endpoints
  login: async (credentials) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    // Mock login logic
    if (credentials.email === 'user@example.com' && credentials.password === 'password') {
      return {
        data: {
          user: {
            id: '1',
            email: 'user@example.com',
            firstName: 'Demo',
            lastName: 'User',
            role: 'client',
          },
          token: 'mock-jwt-token',
        },
      };
    } else if (credentials.email === 'coach@example.com' && credentials.password === 'password') {
      return {
        data: {
          user: {
            id: '2',
            email: 'coach@example.com',
            firstName: 'Coach',
            lastName: 'Demo',
            role: 'coach',
          },
          token: 'mock-jwt-token-coach',
        },
      };
    } else if (credentials.email === 'admin@example.com' && credentials.password === 'password') {
      return {
        data: {
          user: {
            id: '3',
            email: 'admin@example.com',
            firstName: 'Admin',
            lastName: 'User',
            role: 'admin',
          },
          token: 'mock-jwt-token-admin',
        },
      };
    }
    
    throw {
      response: {
        status: 401,
        data: { message: 'Invalid email or password' },
      },
    };
  },
  
  register: async (userData) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return {
      data: {
        user: {
          id: '1',
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          role: userData.role || 'client',
        },
        token: 'mock-jwt-token',
      },
    };
  },
  
  // User endpoints
  getProfile: async () => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return {
      data: {
        user: {
          id: '1',
          email: 'user@example.com',
          firstName: 'Demo',
          lastName: 'User',
          role: 'client',
          profilePicture: null,
          fitnessGoal: 'weightLoss',
          fitnessLevel: 'intermediate',
          height: 175,
          weight: 75,
          birthdate: '1990-01-01',
        },
      },
    };
  },
  
  updateProfile: async (profileData) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return {
      data: {
        user: {
          id: '1',
          email: 'user@example.com',
          ...profileData,
        },
      },
    };
  },
  
  // Exercise endpoints
  getExercises: async () => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return {
      data: {
        exercises: [
          {
            id: '1',
            name: 'Push-up',
            description: 'A classic bodyweight exercise that targets the chest, shoulders, and triceps.',
            difficulty: 'beginner',
            muscleGroups: ['chest', 'shoulders', 'triceps'],
            instructions: [
              'Start in a plank position with hands slightly wider than shoulder-width apart',
              'Lower your body until your chest nearly touches the floor',
              'Push yourself back up to the starting position',
              'Repeat for the desired number of repetitions',
            ],
            imageUrl: 'https://example.com/images/pushup.jpg',
            videoUrl: 'https://example.com/videos/pushup.mp4',
          },
          {
            id: '2',
            name: 'Squat',
            description: 'A compound exercise that targets the quadriceps, hamstrings, and glutes.',
            difficulty: 'beginner',
            muscleGroups: ['quadriceps', 'hamstrings', 'glutes'],
            instructions: [
              'Stand with feet shoulder-width apart',
              'Lower your body by bending your knees and pushing your hips back',
              'Keep your chest up and back straight',
              'Lower until your thighs are parallel to the ground',
              'Push through your heels to return to the starting position',
            ],
            imageUrl: 'https://example.com/images/squat.jpg',
            videoUrl: 'https://example.com/videos/squat.mp4',
          },
          {
            id: '3',
            name: 'Plank',
            description: 'An isometric core exercise that also engages the shoulders, arms, and glutes.',
            difficulty: 'beginner',
            muscleGroups: ['core', 'shoulders'],
            instructions: [
              'Start in a forearm plank position with elbows directly beneath your shoulders',
              'Keep your body in a straight line from head to heels',
              'Engage your core and glutes',
              'Hold the position for the desired amount of time',
            ],
            imageUrl: 'https://example.com/images/plank.jpg',
            videoUrl: 'https://example.com/videos/plank.mp4',
          },
        ],
      },
    };
  },
  
  // Progress endpoints
  getProgress: async () => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return {
      data: {
        progress: [
          {
            id: '1',
            date: '2023-01-01',
            weight: 80,
            bodyFat: 20,
            measurements: {
              chest: 100,
              waist: 85,
              hips: 95,
              biceps: 35,
              thighs: 55,
            },
          },
          {
            id: '2',
            date: '2023-02-01',
            weight: 78,
            bodyFat: 19,
            measurements: {
              chest: 99,
              waist: 83,
              hips: 94,
              biceps: 36,
              thighs: 54,
            },
          },
          {
            id: '3',
            date: '2023-03-01',
            weight: 76,
            bodyFat: 18,
            measurements: {
              chest: 98,
              waist: 81,
              hips: 93,
              biceps: 37,
              thighs: 53,
            },
          },
        ],
      },
    };
  },
  
  addProgress: async (progressData) => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return {
      data: {
        progress: {
          id: '4',
          date: new Date().toISOString().split('T')[0],
          ...progressData,
        },
      },
    };
  },
};

// Export a wrapper that uses the mock API in development
const apiWrapper = {
  get: async (url, config) => {
    if (process.env.USE_MOCK_DB === 'true') {
      // Handle mock API requests
      if (url === '/auth/me') {
        return mockApi.getProfile();
      } else if (url === '/exercises') {
        return mockApi.getExercises();
      } else if (url === '/progress') {
        return mockApi.getProgress();
      }
      
      throw new Error(`Mock API endpoint not implemented: GET ${url}`);
    }
    
    return api.get(url, config);
  },
  
  post: async (url, data, config) => {
    if (process.env.USE_MOCK_DB === 'true') {
      // Handle mock API requests
      if (url === '/auth/login') {
        return mockApi.login(data);
      } else if (url === '/auth/register') {
        return mockApi.register(data);
      } else if (url === '/progress') {
        return mockApi.addProgress(data);
      }
      
      throw new Error(`Mock API endpoint not implemented: POST ${url}`);
    }
    
    return api.post(url, data, config);
  },
  
  put: async (url, data, config) => {
    if (process.env.USE_MOCK_DB === 'true') {
      // Handle mock API requests
      if (url === '/users/profile') {
        return mockApi.updateProfile(data);
      }
      
      throw new Error(`Mock API endpoint not implemented: PUT ${url}`);
    }
    
    return api.put(url, data, config);
  },
  
  delete: async (url, config) => {
    if (process.env.USE_MOCK_DB === 'true') {
      throw new Error(`Mock API endpoint not implemented: DELETE ${url}`);
    }
    
    return api.delete(url, config);
  },
};

export default apiWrapper;
