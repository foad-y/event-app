import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Flex, IconButton } from "@react-native-material/core";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";

import {
  useIsDrawerOpen,
  createDrawerNavigator,
  DrawerContentComponentProps,
  DrawerContentOptions,
  // DrawerContentScrollView,
} from '@react-navigation/drawer';

import Screens from './Screens';
import { Block, Text, Button, Image } from '../components';
import { useTheme } from '../hooks';

const Drawer = createDrawerNavigator();

/* drawer menu screens navigation */
const ScreensStack = () => {
  const { colors } = useTheme();
  const isDrawerOpen = useIsDrawerOpen();
  const animation = useRef(new Animated.Value(0)).current;

  const scale = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.88],
  });

  const borderRadius = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 16],
  });

  const animatedStyle = {
    borderRadius: borderRadius,
    transform: [{ scale: scale }],
  };

  useEffect(() => {
    Animated.timing(animation, {
      duration: 200,
      useNativeDriver: true,
      toValue: isDrawerOpen ? 1 : 0,
    }).start();
  }, [isDrawerOpen, animation]);

  return (
    <Animated.View
      style={StyleSheet.flatten([
        animatedStyle,
        {
          flex: 1,
          overflow: 'hidden',
          borderColor: colors.card,
          borderWidth: isDrawerOpen ? 1 : 0,
        },
      ])}>
      {/*  */}
      <Screens />
    </Animated.View>
  );
};

/* custom drawer menu */
const DrawerContent = (
  props: DrawerContentComponentProps<DrawerContentOptions>,
) => {
  const { navigation } = props;
  // const { t } = useTranslation();
  // const { isDark, handleIsDark } = useData();
  const [active, setActive] = useState('Home');
  const { assets, colors, gradients, sizes } = useTheme();
  const labelColor = colors.text;

  const handleNavigation = useCallback(
    (to) => {
      setActive(to);
      navigation.navigate(to);
    },
    [navigation, setActive],
  );

  // const handleWebLink = useCallback((url) => Linking.openURL(url), []);

  // screen list for Drawer menu
  const screens = [
    { name: "پاک کردن همه اطلاعات", to: 'ClearAllData', icon: assets.home },
    // {name: t('screens.components'), to: 'Components', icon: assets.components},
    // {name: t('screens.articles'), to: 'Articles', icon: assets.document},
    // {name: t('screens.rental'), to: 'Pro', icon: assets.rental},
    // {name: t('screens.profile'), to: 'Profile', icon: assets.profile},
    // {name: t('screens.settings'), to: 'Pro', icon: assets.settings},
    // {name: t('screens.register'), to: 'Register', icon: assets.register},
    // {name: t('screens.extra'), to: 'Pro', icon: assets.extras},
  ];

  return (
    <Flex fill style={{ marginTop: '20%' }} >
      {/* <DrawerContentScrollView
      {...props}
      scrollEnabled
      
      removeClippedSubviews
      renderToHardwareTextureAndroid
      contentContainerStyle={{ paddingBottom: sizes.padding }}> */}
      <Block paddingHorizontal={sizes.padding}>
        <Block flex={0} row justify='space-between' align="center" marginBottom={sizes.l}>
          <Image
            radius={0}
            width={80}
            height={50}
            // color={colors.text}
            source={assets.avatar2}
          // marginRight={sizes.sm}
          />
          <View style={{ marginTop: 5 }} >
            <Text font='IranSans' lineHeight={30} size={25} >رویداد نگار</Text>
          </View>
          {/* <Block>
            <Text size={15} font='IranSans' semibold>
            توسعه شده توسط گروه نورسا دانشوران </Text>
            <Text size={15} font='IranSans' semibold>
            سپیده غلامی
            </Text>
          </Block> */}
        </Block>
        <Flex fill style={{
          justifyContent: 'space-between',
          alignItems: 'center',
          // backgroundColor : 'red'
        }}>

          {screens?.map((screen, index) => {
            const isActive = active === screen.to;
            return (
              <View style={{ display: 'flex', flexDirection: 'row-reverse', justifyContent: 'space-between', width: '100%' }} >

                <Button
                  row
                  justify="space-between"
                  // marginBottom={sizes.s}
                  key={`menu-screen-${screen.name}-${index}`}
                  onPress={() => handleNavigation(screen.to)}>
                  {/* <Block
                flex={0}
                radius={6}
                align="center"
                justify="center"
                width={sizes.md}
                height={sizes.md}
                marginRight={sizes.s}
                gradient={gradients['primary']}
              > */}
                  {/* <Image
                  radius={0}
                  width={14}
                  height={14}
                  source={screen.icon}
                  color={colors['white']}
                /> */}
                  {/* </Block> */}
                  <Text p semibold={isActive} color={labelColor}>
                    {screen.name}
                  </Text>
                </Button>
                <Button
                  onPress={() => handleNavigation(screen.to)}
                >
                  <TouchableOpacity>
                    <IconButton
                      onPress={() => handleNavigation(screen.to)}
                      icon={props => <Icon name="delete" {...props} />} color='red' />
                  </TouchableOpacity>
                </Button>
              </View>
            );
          })}





          {/* <Block
          flex={0}
          height={1}
          marginRight={sizes.md}
          marginVertical={sizes.sm}
          gradient={gradients.menu}
        /> */}

          {/* <Text semibold transform="uppercase" opacity={0.5}>
          {t('menu.documentation')}
          </Text>
          
          <Button
          row
          justify="flex-start"
          marginTop={sizes.sm}
          marginBottom={sizes.s}
          onPress={() =>
            handleWebLink('https://github.com/creativetimofficial')
          }>
          <Block
          flex={0}
          radius={6}
          align="center"
          justify="center"
          width={sizes.md}
          height={sizes.md}
          marginRight={sizes.s}
          gradient={gradients.white}>
          <Image
          radius={0}
          width={14}
              height={14}
              color={colors.black}
              source={assets.documentation}
              />
            </Block> */}
          {/* <Text p color={labelColor}>
            {t('menu.started')}
            </Text>
          </Button> */}

          {/* <Block row justify="space-between" marginTop={sizes.sm}>
          <Text color={labelColor}>{t('darkMode')}</Text>
          <Switch
          checked={isDark}
          onPress={(checked) => {
            handleIsDark(checked);
            Alert.alert(t('pro.title'), t('pro.alert'));
          }}
          />
        </Block> */}

          <View
            style={{
              alignItems: 'center', marginBottom: 20
            }}>
            <Text font='IranSans' size={15} > توسعه شده توسط گروه نورسا دانشوران </Text>
            <Text center font='IranSans' size={18}  > سپیده غلامی </Text>
            <Text>V 1.0.0</Text>
          </View>
        </Flex>
      </Block>
      {/* </DrawerContentScrollView > */}
    </Flex>
  );
};

/* drawer menu navigation */
export default () => {
  const { gradients } = useTheme();

  return (
    <Block gradient={gradients.light}>
      <Drawer.Navigator
        drawerType="slide"
        overlayColor="transparent"
        sceneContainerStyle={{ backgroundColor: 'transparent' }}
        drawerContent={(props) => <DrawerContent {...props} />}
        drawerStyle={{
          flex: 1,
          width: '60%',
          borderRightWidth: 0,
          backgroundColor: 'transparent',
          direction: 'rtl'
        }}>
        <Drawer.Screen name="Screens" component={ScreensStack} />
      </Drawer.Navigator>
    </Block>
  );
};
