import React, { useEffect, useState } from 'react';
import { FlatList, View, Image, BackHandler } from 'react-native';
import { useTheme } from '../hooks';
import { Block, User, Text, Input } from '../components';
import Fab from '../components/Fab';
import ModalAddUser from './ModalUser';
import useDbConnection from '../hooks/useDbConnection';
// import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-root-toast';
import { Flex } from '@react-native-material/core';

export type UserStudentType = {
  id: number;
  fullName: string;
  major: string;
  semester: string;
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
        // backgroundColor: '#f9ca24',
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
    }, 2000); // 2 seconds to tap second-time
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
      //      tx.executeSql("drop table users");
      /** create table if not exist */
      tx.executeSql(
        "create table if not exists users (id integer primary key not null, fullName text not null, major text, semester text, created_At text not null);"
      );

      /** find mainUser if inserted */
      tx.executeSql("select * from users", [], (_, { rows }) => {
        setAllUsers(rows._array);
      });
    });
  }, [reRender]);

  const filtredUser = allUsers.filter(users => users.fullName.includes(search))

  return (
    <Block marginTop={sizes.md}>
      <View style={{ backgroundColor: '#fff', height: 140, paddingTop: 10 }} >
        <View style={{ flexDirection: "row-reverse", justifyContent: 'space-between' }} >
          <Text
            h3
            color='#f9ca24'
            // gradient={gradients.primary}
            style={{
              padding: 5,
              margin: 5,
              marginRight: 20,

            }} >رویداد نگار</Text>
          <Image style={{
            width: 75, height: 35,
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
            placeholder='نام دانشجو مورد نظر خود را سرچ کنید '
          />
        </View>
      </View>
      {
        filtredUser.length === 0 ?
          <Flex fill style={{ alignItems: 'center', justifyContent: 'center' }} >
            <View>
              <Image
                source={assets.photo5}
                style={{ alignItems: 'center', justifyContent: 'center' , width : 320 , height : 320 }}
              />
            </View>
          </Flex>
          :

          <FlatList
            data={filtredUser}
            showsVerticalScrollIndicator={false}
            keyExtractor={(item) => `${item?.id}`}
            style={{ paddingHorizontal: sizes.padding }}
            contentContainerStyle={{ paddingBottom: sizes.l }}
            renderItem={
              user => (
                <User exitToBack={() => setExitApp(-1)} user={user.item} db={db} reRender={() => setReRender(!reRender)} />
              )
            }
          />
      }


      <Fab onClick={() => setOpen(true)} />
      <ModalAddUser
        open={open}
        onClose={() => setOpen(false)}
        db={db}
        reRender={() => setReRender(!reRender)}
      />
    </Block>
  );
};

export default Users;
