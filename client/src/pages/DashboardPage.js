import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
} from '@mui/material';
import {
  DirectionsRun as RunIcon,
  Restaurant as FoodIcon,
  Notifications as NotificationIcon,
  TrendingUp as ProgressIcon,
  Event as EventIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    workoutsCompleted: 0,
    caloriesBurned: 0,
    activeDays: 0,
    streakDays: 0,
  });
  const [upcomingWorkouts, setUpcomingWorkouts] = useState([]);
  const [recentProgress, setRecentProgress] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Simulate loading data
    const timer = setTimeout(() => {
      // Mock data for demonstration
      setStats({
        workoutsCompleted: 12,
        caloriesBurned: 4500,
        activeDays: 8,
        streakDays: 3,
      });
      
      setUpcomingWorkouts([
        { id: 1, title: 'Upper Body Strength', date: 'Today, 5:00 PM', type: 'strength' },
        { id: 2, title: 'HIIT Cardio', date: 'Tomorrow, 7:00 AM', type: 'cardio' },
        { id: 3, title: 'Yoga & Flexibility', date: 'Wed, 6:30 PM', type: 'flexibility' },
      ]);
      
      setRecentProgress([
        { id: 1, metric: 'Weight', value: '165 lbs', change: '-2 lbs', date: '3 days ago' },
        { id: 2, metric: 'Body Fat', value: '18%', change: '-0.5%', date: '1 week ago' },
        { id: 3, metric: 'Bench Press', value: '185 lbs', change: '+10 lbs', date: '2 weeks ago' },
      ]);
      
      setNotifications([
        { id: 1, message: 'Coach David commented on your workout', time: '2 hours ago' },
        { id: 2, message: 'New meal plan available', time: '1 day ago' },
        { id: 3, message: 'Workout reminder: Upper Body Strength', time: '3 hours ago' },
      ]);
      
      setLoading(false);
    }, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <LinearProgress />
        <Box sx={{ mt: 2 }}>
          <Typography variant="h6" align="center">
            Loading your dashboard...
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Welcome back, {user?.firstName || 'User'}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's an overview of your fitness journey
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                Workouts Completed
              </Typography>
              <Typography variant="h3" component="div" color="primary">
                {stats.workoutsCompleted}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                Calories Burned
              </Typography>
              <Typography variant="h3" component="div" color="primary">
                {stats.caloriesBurned}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                Active Days
              </Typography>
              <Typography variant="h3" component="div" color="primary">
                {stats.activeDays}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                This month
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="div" gutterBottom>
                Current Streak
              </Typography>
              <Typography variant="h3" component="div" color="primary">
                {stats.streakDays}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Days in a row
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Dashboard Content */}
      <Grid container spacing={4}>
        {/* Left Column */}
        <Grid item xs={12} md={8}>
          {/* Upcoming Workouts */}
          <Card sx={{ mb: 4 }}>
            <CardHeader 
              title="Upcoming Workouts" 
              action={
                <Button 
                  component={RouterLink} 
                  to="/workout" 
                  color="primary"
                >
                  View All
                </Button>
              }
            />
            <Divider />
            <CardContent>
              <List>
                {upcomingWorkouts.map((workout) => (
                  <ListItem key={workout.id} button component={RouterLink} to={`/workout/${workout.id}`}>
                    <ListItemIcon>
                      <Avatar sx={{ bgcolor: 
                        workout.type === 'strength' ? 'primary.main' : 
                        workout.type === 'cardio' ? 'secondary.main' : 
                        'success.main' 
                      }}>
                        <RunIcon />
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText 
                      primary={workout.title} 
                      secondary={workout.date} 
                    />
                  </ListItem>
                ))}
              </List>
              {upcomingWorkouts.length === 0 && (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
                  No upcoming workouts scheduled
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Recent Progress */}
          <Card>
            <CardHeader 
              title="Recent Progress" 
              action={
                <Button 
                  component={RouterLink} 
                  to="/progress" 
                  color="primary"
                >
                  View All
                </Button>
              }
            />
            <Divider />
            <CardContent>
              <List>
                {recentProgress.map((progress) => (
                  <ListItem key={progress.id}>
                    <ListItemIcon>
                      <Avatar sx={{ bgcolor: 'info.main' }}>
                        <ProgressIcon />
                      </Avatar>
                    </ListItemIcon>
                    <ListItemText 
                      primary={`${progress.metric}: ${progress.value}`} 
                      secondary={`${progress.change} (${progress.date})`} 
                    />
                  </ListItem>
                ))}
              </List>
              {recentProgress.length === 0 && (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
                  No progress data available
                </Typography>
              )}
              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                <Button 
                  variant="contained" 
                  color="primary" 
                  component={RouterLink} 
                  to="/progress/new"
                >
                  Log New Progress
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column */}
        <Grid item xs={12} md={4}>
          {/* Quick Actions */}
          <Card sx={{ mb: 4 }}>
            <CardHeader title="Quick Actions" />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<RunIcon />}
                    component={RouterLink}
                    to="/workout/start"
                  >
                    Start Workout
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<FoodIcon />}
                    component={RouterLink}
                    to="/nutrition"
                  >
                    Log Meal
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<ProgressIcon />}
                    component={RouterLink}
                    to="/progress/new"
                  >
                    Log Progress
                  </Button>
                </Grid>
                <Grid item xs={6}>
                  <Button 
                    variant="outlined" 
                    fullWidth 
                    startIcon={<EventIcon />}
                    component={RouterLink}
                    to="/schedule"
                  >
                    Schedule
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card>
            <CardHeader 
              title="Notifications" 
              action={
                <Button 
                  component={RouterLink} 
                  to="/notifications" 
                  color="primary"
                >
                  View All
                </Button>
              }
            />
            <Divider />
            <CardContent>
              <List>
                {notifications.map((notification) => (
                  <ListItem key={notification.id}>
                    <ListItemIcon>
                      <NotificationIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={notification.message} 
                      secondary={notification.time} 
                    />
                  </ListItem>
                ))}
              </List>
              {notifications.length === 0 && (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
                  No new notifications
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DashboardPage;
