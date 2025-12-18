import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/core';
import { useTheme } from '../hooks/';
import { Button, Input, Image, Text } from '../components/';
import useDbConnection from '../hooks/useDbConnection'
import { Flex } from '@react-native-material/core';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-root-toast';


interface IRegistration {
  name: string;
  email: string;
  password: string;
  agreed: boolean;
}
interface IRegistrationValidation {
  name: boolean;
  email: boolean;
  password: boolean;
  agreed: boolean;
}

const db = useDbConnection();

const Register = () => {

  const navigation = useNavigation();

  // const [registration, setRegistration] = useState<IRegistration>({
  //   name: '',
  //   email: '',
  //   password: '',
  //   agreed: false,
  // });
  const [fullName, setFullName] = useState<string>('')
  const [error, setError] = useState({
    fullName: ""
  })
  const [mainUser, setMainUser] = useState<object>({})
  const { assets, gradients, sizes } = useTheme();
  const [formRegister, setFormRegister] = useState({
    fullName: ""
  })

  // const handleChange = useCallback(
  //   (value) => {
  //     setRegistration((state) => ({ ...state, ...value }));
  //   },
  //   [setRegistration],
  // );
  const Validation = (data: any) => {
    if (!data.fullName) {
      setError({ ...error, fullName: 'نمیتواند خالی باشد ' })
      return false
    }
    else
      setError({ fullName: '' })
    return true
  }

  useEffect(() => {
    db.transaction((tx) => {
      //  tx.executeSql("drop table mainUser");
      /** create table if not exist */
      tx.executeSql(
        "create table if not exists mainUser (id integer primary key not null, fullName text);"
      );

      /** find mainUser if inserted */
      tx.executeSql("select * from mainUser", [], (_, { rows }) => {
        if (rows.length > 0) {
          setMainUser(rows._array[0]);
          Toast.show('لطفا منتظر بمانید ...', {
            duration: 1000,
            backgroundColor: '#000',
            opacity: 0.7,
            animation: true,

          });
          navigation.navigate("Users");
        }
      });
    });
  }, []);

  const AddMainUser = () => {
    if (Validation(formRegister))
      db.transaction(
        (tx) => {
          tx.executeSql("insert into mainUser (fullName) values (?)", [fullName]);

          tx.executeSql("select * from mainUser", [], (_, { rows }) => {
            if (rows.length > 0) {
              setMainUser(rows[0]);
              Toast.show('خوش آمدید', {
                duration: 2000,
                backgroundColor: '#44bd32',
                animation: true,
                containerStyle: { borderRadius: 10 }
              });
              navigation.navigate("Users");
            }
          });
          //         tx.executeSql("drop database event.db")
        },
        null);
    else
      Toast.show("لطفا نام و نام خانوادگی خود را وارد کنید", {
        duration: 2000,
        backgroundColor: "#f9ca24",
        animation: true,
        opacity: 10
      })
  }


  return (
    <Flex fill style={{ backgroundColor: '#fff', height: '100%' }} >
      <StatusBar backgroundColor='#fff' />

      <View style={{ marginHorizontal: '2%', marginTop: 10 }} >
        <Image
          marginTop={30}
          background
          resizeMode="cover"
          padding={sizes.sm}
          radius={sizes.cardRadius}
          source={assets.background}
          height={sizes.height * 0.23}
        >
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text font='LaleZar' size={35} lineHeight={50} center white marginBottom={5}>رویداد نگار</Text>
          </View>
        </Image>
      </View>
      <View style={{ marginTop: 40 }} >
        <Input
          danger={Boolean(error.fullName)}
          onChangeText={(fullName) => setFormRegister({ ...formRegister, fullName })}
          textAlign='center' style={{ marginHorizontal: '8%', padding: 10, }}
          placeholder={error.fullName ? error.fullName : 'نام و نام خانوادگی'}
        />
        <View style={{ margin: 20 }} >
          <Button
            onPress={AddMainUser}
            style={{ elevation: 5 }}
            marginVertical={sizes.s}
            marginHorizontal='6%'
            gradient={gradients.primary}
          >
            <Text font='Yekan' size={20} white color='#fff' transform="uppercase">ورود</Text>
          </Button>
        </View>
      </View>
      <Flex fill style={{
        justifyContent: 'space-between',
        alignItems: 'center',

      }}>
        <View>
          <Image
            style={{ width: 320, height: 320 }}
            source={assets.photo6}
          />
        </View>
        <View
          style={{
            alignItems: 'center', marginBottom: 20
          }}>
          <Text font='IranSans' size={18} > توسعه شده توسط گروه نورسا دانشوران </Text>
          <Text center font='IranSans' size={18}  > سپیده غلامی </Text>
        </View>
      </Flex>
    </Flex>
  );
};

export default Register;
