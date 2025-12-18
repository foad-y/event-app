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
import axiosInstance from '../services/axiosInstance';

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
    const [feedbacks, setFeedbacks] = useState<any[]>([]);
    const [selectedFeedbacks, setSelectedFeedbacks] = useState<number[]>([]);
    useEffect(() => {
        if (open) {
            axiosInstance.get('/api/feedbacks').then(res => {
                setFeedbacks(res.data);
            }).catch(err => console.log(err));
        }
    }, [open]);

    useEffect(() => {
        if (eventData) {
            let selectedFeedbacks: number[] = [];
            if (eventData.feedback) {
                if (typeof eventData.feedback === 'string') {
                    selectedFeedbacks = JSON.parse(eventData.feedback);
                } else if (typeof eventData.feedback === 'number') {
                    selectedFeedbacks = [eventData.feedback];
                }
            }
            setFormEvent({
                ...formEvent,
                eventName: eventData.eventName,
                eventPlace: eventData.eventPlace,
                observer: eventData.observer,
                eventText: eventData.eventText,
                interpretation: eventData.interpretation,
                score: eventData.score,
                feedbackDescription: eventData.feedbackDescription,
                selectedFeedbacks,
                created_At: eventData.created_At,
            });
            setSelectedFeedbacks(selectedFeedbacks);
        }
    }, [eventData]);

    const [formEvent, setFormEvent] = useState({
        userId: user.id,
        userName: user.fullName,
        eventName: eventData ? eventData.eventName : '',
        eventPlace: eventData ? eventData.eventPlace : '',
        observer: eventData ? eventData.observer : '',
        eventText: eventData ? eventData.eventText : '',
        interpretation: eventData ? eventData.interpretation : '',
        score: eventData ? eventData.score : 0,
        feedbackDescription: eventData ? eventData.feedbackDescription : '',
        selectedFeedbacks: [] as number[],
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
        if (validation(formEvent))
            db.transaction(
                (tx: any) => {
                    tx.executeSql('insert into events (userId, userName, eventName, eventPlace, observer, eventText, interpretation, score, feedbackDescription, feedback, created_At) values (?,?,?,?,?,?,?,?,?,?,?)',
                        [formEvent.userId, formEvent.userName, formEvent.eventName, formEvent.eventPlace, formEvent.observer, formEvent.eventText, formEvent.interpretation, formEvent.score, formEvent.feedbackDescription, JSON.stringify(formEvent.selectedFeedbacks), new Date().toISOString()]
                    );
                    reRender();
                    Toast.show('رویداد با موفقیت اضافه شد ', {
                        duration: 2000,
                        backgroundColor: '#44bd32',
                        animation: true,
                        containerStyle: { borderRadius: 10 },
                    });
                    onClose();
                    // TODO: ارسال رویداد به بله و سرور
                    setFormEvent({
                        ...formEvent,
                        eventName: '',
                        eventPlace: '',
                        observer: '',
                        eventText: '',
                        interpretation: '',
                        score: 0,
                        feedbackDescription: '',
                        selectedFeedbacks: [],
                        created_At: '',
                    });
                    setSelectedFeedbacks([]);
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
                        formEvent.score, formEvent.feedbackDescription, JSON.stringify(formEvent.selectedFeedbacks), eventData.id]
                    );
                    reRender();
                    Toast.show('رویداد با موفقیت ویرایش شد ', {
                        duration: 2000,
                        backgroundColor: '#f9ca24',
                        animation: true,
                        containerStyle: { borderRadius: 10 },
                    });
                    onClose();
                    setFormEvent({
                        ...formEvent,
                        eventName: '',
                        eventPlace: '',
                        observer: '',
                        eventText: '',
                        interpretation: '',
                        score: 0,
                        feedbackDescription: '',
                        selectedFeedbacks: [],
                        created_At: '',
                    });
                    setSelectedFeedbacks([]);
                }, null);
        else
            Toast.show('لطفا تمام مقادیر را به درستی وارد کنید.', {
                duration: 2000,
                backgroundColor: '#eee',
                animation: true,
            });
    }

    return (
        <Modal visible={open} onDismiss={onClose} >
            <Block>
                <View style={Styles.header}>
                    <View style={Styles.headerContent}>
                        <Text font="IranSans" size={23} lineHeight={30}>
                            {user.fullName}
                        </Text>
                        <Text font="IranSans" size={18} color="gray">
                            {user.major} - {user.semester}
                        </Text>
                    </View>
                    <View>
                        <TouchableOpacity onPress={onClose}>
                            <FontAwesome name="remove" size={24} color="red" />
                        </TouchableOpacity>
                    </View>
                </View>
                <ScrollView>
                    <View>
                        <Input
                            danger={Boolean(error.eventName)}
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
                            onChangeText={(eventText) => setFormEvent({ ...formEvent, eventText })}
                            value={formEvent.eventText}
                            multiline
                            numberOfLines={4}
                            style={Styles.textArea}
                            textAlign="right"
                            label="رویداد :" />

                        {error.eventText ? <Text font="IranSans" align="center" size={14} color="red">
                            {error.eventText}
                        </Text> : null}

                        <Input
                            danger={Boolean(error.interpretation)}
                            onChangeText={(interpretation) => setFormEvent({ ...formEvent, interpretation })}
                            value={formEvent.interpretation}
                            multiline
                            numberOfLines={4}
                            style={Styles.textArea}
                            textAlign="right"
                            label="تفسیر :"
                        />

                        {error.interpretation ? <Text font="IranSans" align="center" size={14} color="red">
                            {error.interpretation}
                        </Text> : null}

                        <View style={Styles.sectionContainer}>
                            <Text bold style={Styles.sectionTitle}>عملکرد :</Text>
                            <View style={Styles.chipsContainer}>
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
                            {error.score ? <Text font="IranSans" align="center" size={14} color="red">
                                {error.score}
                            </Text> : null}
                        </View>

                        <Input
                            onChangeText={(feedbackDescription) => setFormEvent({ ...formEvent, feedbackDescription })}
                            value={formEvent.feedbackDescription}
                            multiline
                            numberOfLines={5}
                            style={Styles.textArea}
                            textAlign="right"
                            label="توضیح بازخورد :"
                        />

                        <View style={Styles.sectionContainer}>
                            <Text bold style={Styles.sectionTitle}>بازخورد :</Text>
                            <View style={Styles.feedbackChipsWrapper}>
                                {feedbacks.map((item) => (
                                    <View key={item.id} style={Styles.feedbackChipItem}>
                                        <Chip
                                            label={item.title}
                                            onPress={() => {
                                                const isSelected = selectedFeedbacks.includes(item.id);
                                                const newSelected = isSelected
                                                    ? selectedFeedbacks.filter(id => id !== item.id)
                                                    : [...selectedFeedbacks, item.id];
                                                setSelectedFeedbacks(newSelected);
                                                setFormEvent({ ...formEvent, selectedFeedbacks: newSelected });
                                            }}
                                            color={selectedFeedbacks.includes(item.id) ? '#fff' : 'black'}
                                            style={selectedFeedbacks.includes(item.id) ? Styles.chipActive : Styles.chipDeActive}
                                        />
                                    </View>
                                ))}
                            </View>
                        </View>

                        <View>
                            <Button onPress={eventData ? submitEdit : SubmitAdd} gradient={gradients.primary} style={Styles.submitButton}>
                                <Text color="#fff" font="Yekan" size={18}> ثبت رویداد</Text>
                            </Button>
                        </View>
                    </View>
                </ScrollView>
            </Block>
        </Modal>
    )
}

const Styles = StyleSheet.create({
    header: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        margin: 35,
    },
    headerContent: {
        flexDirection: 'column',
    },
    input1: {
        margin: 10,
        marginHorizontal: 40,
        fontFamily: 'Yekan',
    },
    textArea: {
        margin: 10,
        marginHorizontal: 40,
        minHeight: 80,
        textAlignVertical: 'top',
        paddingTop: 10,
    },
    sectionContainer: {
        marginVertical: 15,
    },
    sectionTitle: {
        marginHorizontal: 40,
        marginBottom: 10,
    },
    chipsContainer: {
        flexDirection: 'row-reverse',
        justifyContent: 'center',
        flexWrap: 'wrap',
        paddingHorizontal: 20,
        marginVertical: 5,
    },
    feedbackChipsWrapper: {
        flexDirection: 'row-reverse',
        flexWrap: 'wrap',
        paddingHorizontal: 30,
        justifyContent: 'flex-start',
    },
    feedbackChipItem: {
        marginVertical: 4,
        marginHorizontal: 3,
    },
    chipActive: {
        backgroundColor: '#F35588',
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    chipDeActive: {
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    submitButton: {
        margin: 10,
        padding: 10,
        marginHorizontal: 30,
        marginBottom: 30,
    },
})

export default ModalAddEvent;