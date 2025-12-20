/* eslint-disable react-native/no-inline-styles */
/* eslint-disable prettier/prettier */
import React, { useState, useEffect } from 'react';
import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { Block, Button, Text, Image } from '../components';
import Fab from '../components/Fab';
import { useTheme } from '../hooks';
import Event from './Event';
import ModalAddEvent from './ModalAddEvent';
import useDbConnection from '../hooks/useDbConnection';
import { useNavigation } from '@react-navigation/native';
import { Flex } from '@react-native-material/core';

const db = useDbConnection();

const Events = ({ route }: any) => {
  const navigation = useNavigation();

  const User = route.params.user;
  const { colors, sizes, assets } = useTheme();
  const [open, setOpen] = useState<boolean>(false);
  const [reRender, setReRender] = useState<boolean>(false);
  const [events, setEvents] = useState<any>([]);
  const [editData, setEditData] = useState(null);
  const [openDetails, setOpenDetails] = useState<boolean>(false);

  useEffect(() => {
    db.transaction((tx) => {
      // tx.executeSql("drop table events");
      /** create table if not exist */
      // تغییر ساختار: score و feedback به صورت text ذخیره می‌شوند
      tx.executeSql(
        `create table if not exists events (
          id integer primary key not null, 
          userId integer, 
          userName text not null, 
          eventName text not null, 
          eventPlace text, 
          observer text not null, 
          eventText text, 
          interpretation text, 
          score text, 
          feedbackDescription text, 
          feedback text, 
          created_At text not null
        );`
      );
    });
  }, []);

  useEffect(() => {
    db.transaction((tx) => {
      /** select all events */
      tx.executeSql(
        `select * from events where userId = ?`,
        [User.id],
        (_, { rows }) => {
          setEvents(rows._array);
        }
      );
    });
  }, [reRender, User.id]);

  return (
    <Block safe marginTop={sizes.md}>
      <View style={{ margin: 5 }}>
        <Block flex={0}>
          <Image
            background
            resizeMode="cover"
            padding={sizes.sm}
            paddingBottom={sizes.l}
            radius={sizes.cardRadius}
            source={assets.background}>
            <Button
              row
              flex={0}
              justify="flex-start"
              onPress={() => navigation.goBack()}>
              <Image
                radius={0}
                width={10}
                height={18}
                color={colors.white}
                source={assets.arrow}
                transform={[{ rotate: '180deg' }]}
              />
              <Text p font="Yekan" white marginLeft={sizes.s}>
                بازگشت
              </Text>
            </Button>
            <Block justify="center" marginTop='10%' flex={0} align="center">
              <Text h3 font="Yekan" center white>
                {User?.fullName}
              </Text>
              <Block row marginVertical={sizes.m}>
              </Block>
            </Block>
          </Image>

          <Block
            flex={0}
            radius={sizes.sm}
            marginTop={-sizes.l}
            marginHorizontal="8%"
            color="rgba(255,255,255,0.2)">
            <Block
              row
              blur
              flex={0}
              intensity={100}
              radius={sizes.sm}
              overflow="hidden"
              tint={colors.blurTint}
              justify="space-evenly"
              paddingVertical={sizes.sm}
              renderToHardwareTextureAndroid>
              <Block align="center">
                <Text h5>رویدادها</Text>
                <Text>{events.length}</Text>
              </Block>
              <Block align="center">
                <Text h5>رشته</Text>
                <Text>{User.major}</Text>
              </Block>
              <Block align="center">
                <Text h5>ترم</Text>
                <Text>{User.semester}</Text>
              </Block>
            </Block>
          </Block>
        </Block>
      </View>

      {events.length === 0 ? (
        <Flex fill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <View>
            <Image
              source={assets.photo5}
              style={{ alignItems: 'center', justifyContent: 'center', width: 320, height: 320 }}
            />
          </View>
        </Flex>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id.toString()}
          style={{ paddingHorizontal: sizes.padding }}
          renderItem={(event) => (
            <Event
              setEditData={setEditData}
              db={db}
              data={event.item}
              openDetails={() => setOpenDetails(true)}
              open={openDetails}
              onClose={() => setOpenDetails(false)}
              User={User}
              reRender={() => setReRender(!reRender)}
            />
          )}
        />
      )}
      <Fab onClick={() => setOpen(true)} />
      <ModalAddEvent
        eventData={editData}
        user={User}
        open={open || Boolean(editData)}
        db={db}
        onClose={editData ? () => setEditData(null) : () => setOpen(false)}
        reRender={() => setReRender(!reRender)}
      />
    </Block>
  );
};

export default Events;