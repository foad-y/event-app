/* eslint-disable react-native/no-inline-styles */
/* eslint-disable prettier/prettier */
import React, { useEffect, useState } from 'react';
import { FlatList, View, Image, BackHandler } from 'react-native';
import { useTheme } from '../hooks';
import { Block, User, Text, Input } from '../components';
import Fab from '../components/Fab';
import ModalAddUser from './ModalUser';
import useDbConnection from '../hooks/useDbConnection';
import Toast from 'react-native-root-toast';
import { Flex } from '@react-native-material/core';

export type UserStudentType = {
  id: number;
  fullName: string;
  major: string;
  semester: string;
  phoneNumber: string;
}

const db = useDbConnection();

const Users = () => {
  const [allUsers, setAllUsers] = useState<any>([]);
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<boolean>(false);
  const [reRender, setReRender] = useState<boolean>(false);
  const { sizes, assets } = useTheme();
  const [exitApp, setExitApp] = useState(0);
  
  const backAction = () => {
    if (exitApp === 0) {
      setExitApp(exitApp + 1);
      Toast.show('جهت خروج بار دیگر کلیک کنید ', {
        duration: 1000,
        opacity: 0.7,
        animation: true,
      });
    } else if (exitApp === 1) {
      BackHandler.exitApp();
    } else {
      setExitApp(0);
      return false;
    }

    setTimeout(() => {
      setExitApp(0);
    }, 2000);
    return true;
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );
    return () => backHandler.remove();
  });

  useEffect(() => {
    db.transaction((tx) => {
      tx.executeSql(
        'create table if not exists users (id integer primary key not null, fullName text not null, major text, semester text, phoneNumber text, created_At text not null);',
      );

      // چک کن ستون phoneNumber وجود داره یا نه
    // tx.executeSql('PRAGMA table_info(users);', [], (_, { rows }) => {
    //   const columns = rows._array.map((col: any) => col.name);
    //   if (!columns.includes('phoneNumber')) {
    //     // اگر وجود نداره، اضافه کن
    //     tx.executeSql('ALTER TABLE users ADD COLUMN phoneNumber text;');
    //   }
    // });
    // tx.executeSql('PRAGMA table_info(users);', [], (_, { rows }) => {
    //   console.log('Table columns:', rows._array);
    // });

      // دریافت تمام کاربران
      tx.executeSql('select * from users', [], (_, { rows }) => {
        setAllUsers(rows._array);
      });
    });
  }, [reRender]);

  // فیلتر کاربران بر اساس نام یا شماره تلفن
  const filtredUser = allUsers.filter(user => 
    user.fullName.includes(search) || 
    (user.phoneNumber && user.phoneNumber.includes(search))
  );

  return (
    <Block marginTop={sizes.md}>
      <View style={{ backgroundColor: '#fff', height: 140, paddingTop: 10 }}>
        <View style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }}>
          <Text
            h3
            color='#f9ca24'
            style={{
              padding: 5,
              margin: 5,
              marginRight: 20,
            }}>
            رویداد نگار
          </Text>
          <Image 
            style={{
              width: 75, 
              height: 35,
              borderRadius: 50,
              margin: 10,
              marginLeft: 10,
            }}
            source={assets.avatar2}
          />
        </View>
        <View>
          <Input
            search
            onChangeText={(e) => setSearch(e)}
            textAlign='right'
            style={{
              padding: 5,
              margin: 5,
              marginHorizontal: 20,
            }}
            placeholder='نام یا شماره دانشجو را جستجو کنید'
          />
        </View>
      </View>
      
      {filtredUser.length === 0 ? (
        <Flex fill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <View>
            <Image
              source={assets.photo5}
              style={{ 
                alignItems: 'center', 
                justifyContent: 'center', 
                width: 320, 
                height: 320 
              }}
            />
          </View>
        </Flex>
      ) : (
        <FlatList
          data={filtredUser}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => `${item?.id}`}
          style={{ paddingHorizontal: sizes.padding }}
          contentContainerStyle={{ paddingBottom: sizes.l }}
          renderItem={({ item }) => (
            <User 
              exitToBack={() => setExitApp(-1)} 
              user={item} 
              db={db} 
              reRender={() => setReRender(!reRender)} 
            />
          )}
        />
      )}

      <Fab onClick={() => setOpen(true)} />
      <ModalAddUser
        open={open}
        onClose={() => setOpen(false)}
        db={db}
        reRender={() => setReRender(!reRender)}
        user={null}
      />
    </Block>
  );
};

export default Users;