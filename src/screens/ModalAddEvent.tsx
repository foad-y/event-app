/* eslint-disable no-shadow */
/* eslint-disable prettier/prettier */
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Block, Button, Input, Text } from '../components';
import { useTheme } from '../hooks';
import { FontAwesome } from '@expo/vector-icons';
import { Chip } from '@react-native-material/core';
import { UserStudentType } from './Users';
import Toast from 'react-native-root-toast';
import baleService from '../services/BaleService';

type PropsModalAddEvent = {
    open: boolean,
    onClose: () => void,
    db: any,
    user: UserStudentType,
    reRender: () => void,
    eventData?: any
}

const ModalAddEvent = ({ open, onClose, db, reRender, user, eventData }: PropsModalAddEvent) => {
    const { gradients } = useTheme();
    useEffect(() => {
        if (eventData) {
            setFormEvent({
                ...formEvent,
                eventName: eventData.eventName,
                eventPlace: eventData.eventPlace,
                observer: eventData.observer,
                eventText: eventData.eventText,
                interpretation: eventData.interpretation,
                score: eventData.score,
                feedbackDescription: eventData.feedbackDescription,
                feedback: eventData.feedback,
                created_At: eventData.created_At,
            });
        }
    }, [eventData]);

    const [formEvent, setFormEvent] = useState({
        userId: user.id,
        userName: user.fullName,//
        eventName: eventData ? eventData.eventName : '',
        eventPlace: eventData ? eventData.eventPlace : '',
        observer: eventData ? eventData.observer : '',
        eventText: eventData ? eventData.eventText : '',
        interpretation: eventData ? eventData.interpretation : '',
        score: eventData ? eventData.score : 0,
        feedbackDescription: eventData ? eventData.feedbackDescription : '',
        feedback: eventData ? eventData.feedback : 0,
        created_At: eventData ? eventData.created_At : '',
    });

    const [error, setError] = useState({
        eventName: '',
        eventPlace: '',
        observer: '',
        eventText: '',
        interpretation: '',
        score: '',
        created_At: '',
    });

    let data = [
        {
            id: 1,
            lable: 'ضعیف',
        },
        {
            id: 2,
            lable: 'خوب',
        },
        {
            id: 3,
            lable: 'خیلی خوب',
        },
        {
            id: 4,
            lable: 'عالی',
        },
    ];

    let data2 = [
        {
            id: 1,
            lable: 'بازخورد1',
        },
        {
            id: 2,
            lable: 'بازخورد2',
        },
        {
            id: 3,
            lable: 'بازخورد3',
        },
        {
            id: 4,
            lable: 'بازخورد4',
        },
    ];
    const validation = (data: any) => {
        if (!data.eventName) {
            setError({ ...error, eventName: 'نمیتواند خالی باشد.' })
            return false
        }
        else if (!data.eventPlace) {
            setError({ ...error, eventPlace: 'نمیتواند خالی باشد.' })
            return false
        }
        else if (!data.observer) {
            setError({ ...error, observer: 'نمیتواند خالی باشد.' })
            return false
        }
        else if (!data.eventText) {
            setError({ ...error, eventText: 'نمیتواند خالی باشد.' })
            return false
        }
        else if (!data.interpretation) {
            setError({ ...error, interpretation: 'نمیتواند خالی باشد.' })
            return false
        }
        else if (data.score === 0) {
            setError({ ...error, score: 'عملکرد انتخاب نشده است.' })
            return false
        }
        // else if (data.score === 0) {
        //     Toast.show('عملکرد نمیتواند خالی باشد ', {
        //         duration: 2000,
        //         backgroundColor: '#f9ca24',
        //         animation: true,
        //         containerStyle: { borderRadius: 10 , zIndex : 1 }
        //     });
        //     return false
        // }
        else {
            setError({
                eventName: '',
                eventPlace: '',
                observer: '',
                eventText: '',
                interpretation: '',
                score: '',
                created_At: '',
            }
            )
            return true;
        }
    };

    const SubmitAdd = () => {
        console.log('bale', baleService.getMe());

        return;
        if (validation(formEvent))
            db.transaction(
                (tx: any) => {
                    tx.executeSql('insert into events (userId, userName, eventName, eventPlace, observer, eventText, interpretation, score, feedbackDescription, feedback, created_At) values (?,?,?,?,?,?,?,?,?,?,?)',
                        [formEvent.userId, formEvent.userName, formEvent.eventName, formEvent.eventPlace, formEvent.observer, formEvent.eventText, formEvent.interpretation, formEvent.score, formEvent.feedbackDescription, formEvent.feedback, new Date().toISOString()]
                    );
                    reRender();
                    Toast.show('رویداد با موفقیت اضافه شد ', {
                        duration: 2000,
                        backgroundColor: '#44bd32',
                        animation: true,
                        containerStyle: { borderRadius: 10 },
                    });
                    onClose();
                    setFormEvent({
                        ...formEvent,
                        // userId: 0,
                        // userName: "",
                        eventName: '',
                        eventPlace: '',
                        observer: '',
                        eventText: '',
                        interpretation: '',
                        score: 0,
                        feedbackDescription: '',
                        feedback: 0,
                        created_At: '',
                    });
                }, null);
        else
            Toast.show('لطفا تمام مقادیر را به درستی وارد کنید.', {
                duration: 2000,
                backgroundColor: '#f9ca24',
                animation: true,
                containerStyle: { borderRadius: 10 },
            });
    }


    const submitEdit = () => {
        if (validation(formEvent))
            db.transaction(
                (tx: any) => {
                    tx.executeSql('update events set eventName = ?, eventPlace=?, observer=?, eventText=?, interpretation=?, score=?, feedbackDescription=?, feedback=? where id = ?;',
                        [formEvent.eventName, formEvent.eventPlace, formEvent.observer, formEvent.eventText, formEvent.interpretation,
                        formEvent.score, formEvent.feedbackDescription, formEvent.feedback, eventData.id]
                    );
                    reRender();
                    Toast.show('رویداد با موفقیت ویرایش شد ', {
                        duration: 2000,
                        // duration: Toast.durations.SHORT,
                        backgroundColor: '#f9ca24',
                        animation: true,
                        containerStyle: { borderRadius: 10 },
                    });
                    onClose();
                    setFormEvent({
                        ...formEvent,
                        // userId: 0,
                        // userName: "",
                        eventName: '',
                        eventPlace: '',
                        observer: '',
                        eventText: '',
                        interpretation: '',
                        score: 0,
                        feedbackDescription: '',
                        feedback: 0,
                        created_At: '',
                    });
                }, null);
        else
            Toast.show('لطفا تمام مقادیر را به درستی وارد کنید.', {
                duration: 2000,
                // duration: Toast.durations.SHORT,
                backgroundColor: '#eee',
                animation: true,
            });
    }


    return (
        <Modal visible={open} onDismiss={onClose} >
            <Block>
                <View style={{
                    flexDirection: 'row-reverse',
                    justifyContent: 'space-between',
                    margin: 35,
                }}>
                    <View style={{ flexDirection: 'column' }} >
                        <Text font="IranSans" size={23} lineHeight={30} >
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
                        <Input
                            danger={Boolean(error.eventName)}
                            // placeholder={error.eventName}
                            onChangeText={(eventName) => setFormEvent({ ...formEvent, eventName })}
                            style={Styles.input1}
                            textAlign="right"
                            value={formEvent.eventName}
                            label="نام رویداد :"
                        />
                        {error.eventName ? <Text font="IranSans" align="center" size={14} color="red">
                            {error.eventName}
                        </Text> : null}

                        <Input
                            danger={Boolean(error.eventPlace)}
                            // placeholder={error.eventPlace}
                            onChangeText={(eventPlace) => setFormEvent({ ...formEvent, eventPlace })}
                            style={Styles.input1}
                            textAlign="right"
                            value={formEvent.eventPlace}
                            label="محل رویداد :" />

                        {error.eventPlace ? <Text font="IranSans" align="center" size={14} color="red">
                            {error.eventPlace}
                        </Text> : null}

                        <Input
                            danger={Boolean(error.observer)}
                            // placeholder={error.observer}
                            onChangeText={(observer) => setFormEvent({ ...formEvent, observer })}
                            value={formEvent.observer}
                            style={Styles.input1}
                            textAlign="right"
                            label="نام مشاهده گر :" />

                        {error.observer ? <Text font="IranSans" align="center" size={14} color="red">
                            {error.observer}
                        </Text> : null}

                        <Input
                            danger={Boolean(error.eventText)}
                            // placeholder={error.eventText}
                            onChangeText={(eventText) => setFormEvent({ ...formEvent, eventText })}
                            value={formEvent.eventText}
                            multiline
                            style={Styles.input2}
                            textAlign="right"
                            label="رویداد :" />

                        {error.eventText ? <Text font="IranSans" align="center" size={14} color="red">
                            {error.eventText}
                        </Text> : null}

                        <Input
                            danger={Boolean(error.interpretation)}
                            // placeholder={error.interpretation}
                            onChangeText={(interpretation) => setFormEvent({ ...formEvent, interpretation })}
                            value={formEvent.interpretation}
                            multiline
                            style={Styles.input2}
                            textAlign="right"
                            label="تفسیر :"
                        />

                        {error.interpretation ? <Text font="IranSans" align="center" size={14} color="red">
                            {error.interpretation}
                        </Text> : null}

                        {/* <Input style={Styles.input1} textAlign='right' label="نمره :"/> */}

                        <View>
                            <Text bold style={{ marginHorizontal: 40 }} >عملکرد :</Text>
                            <View style={{ flexDirection: 'row-reverse', justifyContent: 'center', marginVertical: 10 }} >
                                {data.map((index) => (
                                    <Chip
                                        label={index.lable}
                                        key={index.id}
                                        onPress={() => setFormEvent({ ...formEvent, score: index.id })}
                                        color={formEvent.score === index.id ? '#fff' : 'black'}
                                        style={formEvent.score === index.id ? Styles.chipActive : Styles.chipDeActive}
                                    />
                                ))}
                            </View>
                        </View>


                        <Input
                            onChangeText={(feedbackDescription) => setFormEvent({ ...formEvent, feedbackDescription })}
                            value={formEvent.feedbackDescription}
                            multiline
                            style={Styles.input2}
                            textAlign="right"
                            label="توضیح بازخورد :"
                        />


                        <View>
                            <Text bold style={{ marginHorizontal: 40 }} >بازخورد :</Text>
                            <View style={{ flexDirection: 'row-reverse', justifyContent: 'center', marginVertical: 10 }} >
                                {data2.map((index) => (
                                    <Chip
                                        label={index.lable}
                                        key={index.id}
                                        onPress={() => setFormEvent({ ...formEvent, feedback: index.id })}
                                        color={formEvent.feedback === index.id ? '#fff' : 'black'}
                                        style={formEvent.feedback === index.id ? Styles.chipActive : Styles.chipDeActive}
                                    />
                                ))}
                            </View>
                        </View>

                        {error.score ? <Text font="IranSans" align="center" size={14} color="red">
                            {error.score}
                        </Text> : null}

                        <View>
                            <Button onPress={eventData ? submitEdit : SubmitAdd} gradient={gradients.primary} style={{ margin: 10, padding: 10, marginHorizontal: 30 }} >
                                <Text color="#fff" font="Yekan" size={18} > ثبت رویداد</Text>
                            </Button>
                        </View>
                    </View>
                </ScrollView>
            </Block>
        </Modal>
    )
}
const Styles = StyleSheet.create({
    input1: {
        margin: 10,
        marginHorizontal: 40,
        fontFamily: 'Yekan',
    },
    input2: {
        margin: 10,
        marginHorizontal: 40,
    },
    chipActive: {
        backgroundColor: '#F35588',
        margin: 1,
    },
    chipDeActive: {
        margin: 1,


    },
})


export default ModalAddEvent;
