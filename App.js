import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

import SplashScreen from './src/screens/SplashScreen'
import LoginScreen from './src/screens/LoginScreen'
import RegisterScreen from './src/screens/RegisterScreen'
import HomeScreen from './src/screens/HomeScreen'
import AddScreen from './src/screens/AddScreen';
import EditScreen from './src/screens/EditScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const RootHome = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintcolor: '#f2edd46',
        headerShown: false,
        tabBarStyle:{
          backgroundColor: '#000',
        }
      }}
      >
      <Tab.Screen 
         name="Home"
         component={HomeScreen}
         options={{
             tabBarLabel: 'Home',
             tabBarIcon: ({ color, size }) => (
             <Icon name="home" color={color} size={size} />
             ),
           }}
         />
          <Tab.Screen 
         name="Add"
         component={AddScreen}
         options={{
           tabBarLabel: 'Add',
           tabBarIcon: ({ color, size }) => (
             <Icon name="plus-circle-outline" color={color} size={size} />
           ),
         }}
       />  
      <Tab.Screen 
         name="Account"
         component={ProfileScreen}
         options={{
           tabBarLabel: 'Account',
           tabBarIcon: ({ color, size }) => (
             <Icon name="account" color={color} size={size} />
           ),
         }}
       />  
    </Tab.Navigator>
  )
}


const App = () => {
  return (
    <NavigationContainer >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="SplashScreen" component={SplashScreen} />
        <Stack.Screen  name="LoginScreen" component={LoginScreen}/>
        <Stack.Screen  name="RegisterScreen" component={RegisterScreen}/>
        <Stack.Screen name="HomeScreen" component={RootHome} />
        <Stack.Screen name="AddScreen" component={AddScreen} />
        <Stack.Screen name="EditScreen" component={EditScreen} />
        {/* <Stack.Screen name="ProfileScreen" component={ProfileScreen} /> */}
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default App