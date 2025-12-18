import { useTheme } from "../hooks";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View, TouchableHighlight, Text } from "react-native";
import { GRADIENTS } from "../constants/light";
import Button from "./Button";
import Block from "./Block";



type PropsFob = {
  onClick: any
}


const Fab = ({ onClick }: PropsFob) => {
  const { gradients } = useTheme();
  return (
    <TouchableHighlight  onPress={onClick}>
    <View
      style={{
        position: 'absolute',
        bottom: 30,
        right: 30,
        margin: 'auto',
        zIndex: 100,
        // backgroundColor: '#44bd32',
        borderRadius: 50,
        width: 70,
        height: 70,
        elevation: 8
      }}
    >
    <Block
          gradient={gradients.primary}
          style={{
            alignItems : 'center',
            justifyContent : 'center',
            position: 'absolute',
            // bottom: 30,
            // right: 30,
            margin: 'auto',
            zIndex: 100,
            borderRadius: 50,
            width: 70,
            height: 70,
            // elevation: 10
          }}>
            <Text
            onPress={onClick}
              style={{
                textAlign: 'center',
                // justifyContent: 'center',
                fontSize: 35,
                // backgroundColor : 'black',
                color: '#fff'
              }}>
              +
            </Text>
        </Block>
    </View>
    </TouchableHighlight>
  )
};

export default Fab;