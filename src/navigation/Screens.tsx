import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';

import {Users, Components, Home, Profile, Register , Events, ClearAllData  } from '../screens';
import {useScreenOptions, useTranslation} from '../hooks';



const Stack = createStackNavigator();

export default () => {
  const {t} = useTranslation();
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions.stack}>
      <Stack.Screen
        name="Register"
        component={Register}
        options={{ headerShown:false  }}
      />

      <Stack.Screen
        name="Components"
        component={Components}
        options={screenOptions.components}
      />

      <Stack.Screen
        name="Users"
        component={Users}
        options={{headerShown : false}}
      />

      <Stack.Screen 
      name="ClearAllData"
       component={ClearAllData}  
       options={{ headerShown : false }} 
       />

      <Stack.Screen
        name="Profile"
        component={Profile}
        options={{headerShown: false}}
      />

      <Stack.Screen
        name="Home"
        component={Home}
        options={{headerShown: false}}
      />
      <Stack.Screen
      name='Events'
      component={Events}
      options={{ headerShown: false }}
      />
      {/* <Stack.Screen 
      name='list'
      component={}

      /> */}
    </Stack.Navigator>
  );
};
