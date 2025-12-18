/* eslint-disable prettier/prettier */
import React from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Block, Button, Text } from '../components';
import { FontAwesome } from '@expo/vector-icons';
import { useTheme } from '../hooks';

type PropsModalDetails = {
    onClose: () => void,
    editData: () => void,
    data: any,
    user: any,

}

const ModalDetails = ({ onClose, data, user, editData }: PropsModalDetails) => {
    const { gradients } = useTheme();
    const allScors = [
        'ضعیف',
        'خوب',
        'خیلی خوب',
        'عالی',
    ];
    console.log('data', data)
    if (!data) { return null; }

    return (
        <Modal visible={Boolean(data)} onDismiss={onClose} >
            <Block>
                <View style={{
                    flexDirection: 'row-reverse',
                    justifyContent: 'space-between',
                    margin: 35,
                }}>
                    <View style={{ flexDirection: 'column' }} >
                        <Text font="IranSans" size={23} lineHeight={30}  >
                            {user.fullName}
                        </Text>
                        <Text font="IranSans" size={18} color="gray" >
                            {user.major} - {user.semester}
                        </Text>
                    </View>
                    <View>
                        <TouchableOpacity onPress={onClose}  >
                            <FontAwesome name="remove" size={24} color="red" />
                        </TouchableOpacity>
                    </View>
                </View>
                <ScrollView>
                    <View>
                        <Text font="IranSans" size={22} lineHeight={30} color="gray" style={Styles.textContainer} >نام رویداد :</Text>
                        <Text font="IranSans" size={27} lineHeight={35} center style={Styles.text} > {data.eventName} </Text>
                        <Text font="IranSans" size={22} lineHeight={30} color="gray" style={Styles.textContainer} >محل رویداد :</Text>
                        <Text font="IranSans" size={27} lineHeight={35} center style={Styles.text} > {data.eventPlace} </Text>
                        <Text font="IranSans" size={22} lineHeight={35} color="gray" style={Styles.textContainer} >نام مشاهده گر :</Text>
                        <Text font="IranSans" size={27} lineHeight={35} center style={Styles.text} > {data.observer} </Text>
                        <Text font="IranSans" size={22} lineHeight={35} color="gray" style={Styles.textContainer} >رویداد :</Text>
                        <Text font="IranSans" size={27} lineHeight={35} center style={Styles.text} > {data.eventText} </Text>
                        <Text font="IranSans" size={22} lineHeight={35} color="gray" style={Styles.textContainer} >تفسیر :</Text>
                        <Text font="IranSans" size={27} lineHeight={35} center style={Styles.text} > {data.interpretation} </Text>
                        <Text font="IranSans" size={22} lineHeight={35} color="gray" style={Styles.textContainer} >نمره :</Text>
                        <Text font="IranSans" size={27} lineHeight={35} center style={Styles.text} > {allScors[data.score - 1]} </Text>
                    </View>
                </ScrollView>
                <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' }} >
                    <Button onPress={onClose} gradient={gradients.success} style={Styles.button} >
                        <Text font="Yekan" size={18} color="#fff" >بازگشت</Text>
                    </Button>
                    <Button onPress={editData} gradient={gradients.info} style={Styles.button} >
                        <Text font="Yekan" size={18} color="#fff" >ویرایش</Text>
                    </Button>
                </View>
            </Block>
        </Modal>

    );
};
export default ModalDetails;

const Styles = StyleSheet.create(
    {

        textContainer: {
            fontSize: 25,
            padding: 15,
            marginHorizontal: 25,
            // backgroundColor : 'red'

        }
        ,
        text: {
            fontSize: 50,

        },
        button: {
            padding: 15,
            // margin : 5,
            marginBottom: 10,
            width: '50%',
        },

    }
);
