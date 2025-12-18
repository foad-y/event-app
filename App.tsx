import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { Platform } from 'react-native'
import { Provider } from '@react-native-material/core'
import { DataProvider } from './src/hooks';
import AppNavigation from './src/navigation/App';
import { RootSiblingParent } from 'react-native-root-siblings';



export default function App() {

  return (
      <DataProvider>
        <Provider>
          <RootSiblingParent>
            <AppNavigation />            
          </RootSiblingParent>
        </Provider>
      </DataProvider>
  );
}
