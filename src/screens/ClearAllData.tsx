import React from 'react';
import {  View } from 'react-native';
import { Flex } from '@react-native-material/core';
import { useTheme, useTranslation } from '../hooks/';
import { Block, Button, Image, Text } from '../components/';
import { useNavigation } from '@react-navigation/native';
import useDbConnection from '../hooks/useDbConnection'
import Toast from 'react-native-root-toast';


const ClearAllData = () => {
  const db = useDbConnection();
  const { assets, gradients, sizes } = useTheme();
  const navigation = useNavigation();

  const handelDeleteAll = () => {
    db.transaction((tx) => {
      tx.executeSql('drop table events')
      tx.executeSql('drop table users')
      tx.executeSql('drop table mainUser')
      tx.executeSql(
        "create table if not exists mainUser (id integer primary key not null, fullName text);" 
      );
      navigation.navigate('Register')
    });
    Toast.show('تمامی اطلاعات با موفقیت پاک شد ', {
      duration: 2000,
      backgroundColor: '#f9ca24',
      animation: true,
      containerStyle : { borderRadius : 10 }
    });
  }

  return (
    <>
      <Image
        background
        source={assets.background}
        padding={sizes.padding}
        style={{ flex: 1 }}>
        <Block safe justify="center">
          <Block card flex={0.4} padding={sizes.sm} marginBottom={sizes.sm}>
            <Flex fill style={{ flexDirection: 'column', justifyContent: 'space-around' }} >
              <View>
                <Text font='Yekan' size={20} marginHorizontal={20} center semibold>
                  آیا از حذف همه اطالاعات اطمینان دارید ؟
                </Text>
              </View>
              <View>
                <Text p font='IranSans' size={22} marginHorizontal={20} color='#ff3f34'>اخطار!!!</Text>
                <Text p font='IranSans' size={18} marginHorizontal={20} color='gray'>شما با حذف اطلاعات، تمامی داده هایی که تا کنون ثبت کردید حذف شده و برنامه دوباره اجرا خواهد شد </Text>
                <Text></Text>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-around' }} >
                <Button
                  width='40%'
                  height={50}
                  onPress={handelDeleteAll}
                  gradient={gradients.danger}
                >
                  <Text bold font='Yekan' size={18} white  >
                    حذف
                  </Text>
                </Button>
                <Button
                  width='40%'
                  height={50}
                  onPress={() => navigation.goBack()}
                  gradient={gradients.info}
                >
                  <Text white bold font='Yekan' size={18} >
                    لغو
                  </Text>
                </Button>
              </View>
            </Flex>
          </Block>
        </Block>
      </Image>
    </>
  );
};

export default ClearAllData;
