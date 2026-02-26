import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Stack,
  Paper,
  Divider,
} from '@mui/material';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import LocalMallIcon from '@mui/icons-material/LocalMall';
import PeopleIcon from '@mui/icons-material/People';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { user, isAuthenticated } = useAuth();

  const isCoach = () => {
    return user && user.role === 'coach';
  };

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          py: 8,
          mb: 6,
          borderRadius: 2,
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)), url(https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=1470&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
                FitLifeHub
              </Typography>
              <Typography variant="h5" paragraph>
                Your all-in-one platform for fitness, nutrition, and wellness coaching.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }}>
                <Button
                  component={RouterLink}
                  to="/foods"
                  variant="contained"
                  color="secondary"
                  size="large"
                >
                  Explore Foods
                </Button>
                <Button
                  component={RouterLink}
                  to="/exercises"
                  variant="outlined"
                  color="inherit"
                  size="large"
                  sx={{ borderColor: 'white', '&:hover': { borderColor: 'white' } }}
                >
                  Browse Exercises
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Typography variant="h4" component="h2" align="center" gutterBottom>
          What We Offer
        </Typography>
        <Typography variant="subtitle1" align="center" color="text.secondary" paragraph sx={{ mb: 6 }}>
          Everything you need for your fitness and wellness journey in one place
        </Typography>

        <Grid container spacing={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
              <RestaurantIcon color="primary" sx={{ fontSize: 60, mb: 2 }} />
              <Typography variant="h6" component="h3" align="center" gutterBottom>
                Nutrition Planning
              </Typography>
              <Typography variant="body2" align="center" color="text.secondary">
                Access our comprehensive food database and create personalized meal plans.
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
              <FitnessCenterIcon color="primary" sx={{ fontSize: 60, mb: 2 }} />
              <Typography variant="h6" component="h3" align="center" gutterBottom>
                AI Workout Coach
              </Typography>
              <Typography variant="body2" align="center" color="text.secondary">
                Get real-time feedback on your form with our AI-powered pose detection technology.
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
              <LocalMallIcon color="primary" sx={{ fontSize: 60, mb: 2 }} />
              <Typography variant="h6" component="h3" align="center" gutterBottom>
                Custom Plans
              </Typography>
              <Typography variant="body2" align="center" color="text.secondary">
                Access professionally designed workout and nutrition plans tailored to your goals.
              </Typography>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
              <PeopleIcon color="primary" sx={{ fontSize: 60, mb: 2 }} />
              <Typography variant="h6" component="h3" align="center" gutterBottom>
                Community Support
              </Typography>
              <Typography variant="body2" align="center" color="text.secondary">
                Connect with coaches and other members to stay motivated on your fitness journey.
              </Typography>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* CTA Section */}
      <Box sx={{ bgcolor: 'grey.100', py: 8, mb: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h4" component="h2" gutterBottom>
                Ready to transform your fitness journey?
              </Typography>
              <Typography variant="body1" paragraph>
                Join FitLifeHub today and get access to our AI coach, nutrition planning tools, and expert guidance.
              </Typography>
              {isAuthenticated ? (
                <Stack direction="row" spacing={2}>
                  <Button
                    component={RouterLink}
                    to="/dashboard"
                    variant="contained"
                    color="primary"
                    size="large"
                  >
                    Go to Dashboard
                  </Button>
                  {isCoach() && (
                    <Button
                      component={RouterLink}
                      to="/coach/dashboard"
                      variant="outlined"
                      color="primary"
                      size="large"
                    >
                      Coach Dashboard
                    </Button>
                  )}
                </Stack>
              ) : (
                <Stack direction="row" spacing={2}>
                  <Button
                    component={RouterLink}
                    to="/register"
                    variant="contained"
                    color="primary"
                    size="large"
                  >
                    Sign Up Now
                  </Button>
                  <Button
                    component={RouterLink}
                    to="/login"
                    variant="outlined"
                    color="primary"
                    size="large"
                  >
                    Login
                  </Button>
                </Stack>
              )}
            </Grid>
            <Grid item xs={12} md={6}>
              <Box
                component="img"
                src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=600&q=80"
                alt="Fitness journey"
                sx={{
                  width: '100%',
                  borderRadius: 2,
                  boxShadow: 3,
                }}
              />
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Featured Plans Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Typography variant="h4" component="h2" align="center" gutterBottom>
          Featured Plans
        </Typography>
        <Typography variant="subtitle1" align="center" color="text.secondary" paragraph sx={{ mb: 6 }}>
          Discover popular plans created by our expert coaches
        </Typography>

        <Grid container spacing={4}>
          {[1, 2, 3].map((plan) => (
            <Grid item key={plan} xs={12} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={`https://source.unsplash.com/random/300x200?fitness=${plan}`}
                  alt="Plan cover"
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h3" gutterBottom>
                    {plan === 1 && 'Complete Body Transformation'}
                    {plan === 2 && 'Advanced HIIT Program'}
                    {plan === 3 && 'Nutrition & Wellness Bundle'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {plan === 1 && 'A comprehensive 12-week program for total body transformation.'}
                    {plan === 2 && 'High-intensity interval training for experienced fitness enthusiasts.'}
                    {plan === 3 && 'Complete nutrition guidance with meal plans and recipes.'}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" color="primary.main">
                      ${plan === 1 ? '49.99' : plan === 2 ? '39.99' : '29.99'}
                    </Typography>
                    <Button
                      component={RouterLink}
                      to="/plans"
                      variant="outlined"
                      size="small"
                    >
                      View Details
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default HomePage;
