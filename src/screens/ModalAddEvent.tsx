/* eslint-disable prettier/prettier */
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { Block, Button, Input, Text } from '../components';
import { useTheme } from '../hooks';
import { FontAwesome, MaterialCommunityIcons } from '@expo/vector-icons';
import { Chip } from '@react-native-material/core';
import { UserStudentType } from './Users';
import Toast from 'react-native-root-toast';
import axiosInstance from '../services/axiosInstance';

type FeedbackItem = {
    id: number;
    title: string;
};

type PropsModalAddEvent = {
    open: boolean,
    onClose: () => void,
    db: any,
    user: UserStudentType,
    reRender: () => void,
    eventData?: any
}

const ModalAddEvent = ({ open, onClose, db, reRender, user, eventData }: PropsModalAddEvent) => {
    const { gradients, sizes } = useTheme();
    const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
    const [selectedFeedbacks, setSelectedFeedbacks] = useState<FeedbackItem[]>([]);
    const [loadingFeedbacks, setLoadingFeedbacks] = useState<boolean>(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);

    // گزینه‌های امتیاز
    const scoreOptions = [
        { id: 1, label: 'ضعیف', color: '#e74c3c' },
        { id: 2, label: 'خوب', color: '#f39c12' },
        { id: 3, label: 'خیلی خوب', color: '#3498db' },
        { id: 4, label: 'عالی', color: '#27ae60' },
    ];

    // دریافت فیدبک‌ها از سرور
    useEffect(() => {
        if (open) {
            setLoadingFeedbacks(true);
            axiosInstance.get('/api/feedbacks')
                .then(res => {
                    setFeedbacks(res.data);
                })
                .catch(err => console.log(err))
                .finally(() => setLoadingFeedbacks(false));
        }
    }, [open]);

    // پر کردن فرم در حالت ویرایش
    useEffect(() => {
        if (eventData && feedbacks.length > 0) {
            // پارس کردن feedback که به صورت JSON ذخیره شده
            let parsedFeedbacks: FeedbackItem[] = [];
            if (eventData.feedback) {
                try {
                    parsedFeedbacks = JSON.parse(eventData.feedback);
                } catch {
                    parsedFeedbacks = [];
                }
            }

            setFormEvent({
                userId: user.id,
                userName: user.fullName,
                eventName: eventData.eventName || '',
                eventPlace: eventData.eventPlace || '',
                observer: eventData.observer || '',
                eventText: eventData.eventText || '',
                interpretation: eventData.interpretation || '',
                score: eventData.score || '',
                feedbackDescription: eventData.feedbackDescription || '',
                created_At: eventData.created_At || '',
            });
            setSelectedFeedbacks(parsedFeedbacks);
        }
    }, [eventData, feedbacks, user.id, user.fullName]);

    const [formEvent, setFormEvent] = useState({
        userId: user.id,
        userName: user.fullName,
        eventName: '',
        eventPlace: '',
        observer: '',
        eventText: '',
        interpretation: '',
        score: '',
        feedbackDescription: '',
        created_At: '',
    });

    const [error, setError] = useState({
        eventName: '',
        eventPlace: '',
        observer: '',
        eventText: '',
        interpretation: '',
        score: '',
    });

    // تابع‌های مدیریت focus
    const handleFocus = (fieldName: string) => {
        setFocusedField(fieldName);
        // پاک کردن خطای مربوط به فیلد هنگام focus
        if (error[fieldName as keyof typeof error]) {
            setError(prev => ({ ...prev, [fieldName]: '' }));
        }
    };

    const handleBlur = () => {
        setFocusedField(null);
    };

    // تابع helper برای گرفتن border color
    const getBorderColor = (fieldName: string) => {
        if (error[fieldName as keyof typeof error]) {
            return '#e74c3c';
        }
        if (focusedField === fieldName) {
            return '#3498db';
        }
        return '#ecf0f1';
    };

    // تابع validation
    const validation = (data: typeof formEvent) => {
        const newErrors = {
            eventName: '',
            eventPlace: '',
            observer: '',
            eventText: '',
            interpretation: '',
            score: '',
        };

        let isValid = true;

        if (!data.eventName.trim()) {
            newErrors.eventName = 'نام رویداد نمی‌تواند خالی باشد.';
            isValid = false;
        }
        if (!data.eventPlace.trim()) {
            newErrors.eventPlace = 'محل رویداد نمی‌تواند خالی باشد.';
            isValid = false;
        }
        if (!data.observer.trim()) {
            newErrors.observer = 'نام مشاهده‌گر نمی‌تواند خالی باشد.';
            isValid = false;
        }
        if (!data.eventText.trim()) {
            newErrors.eventText = 'شرح رویداد نمی‌تواند خالی باشد.';
            isValid = false;
        }
        if (!data.interpretation.trim()) {
            newErrors.interpretation = 'تفسیر نمی‌تواند خالی باشد.';
            isValid = false;
        }
        if (!data.score) {
            newErrors.score = 'عملکرد انتخاب نشده است.';
            isValid = false;
        }

        setError(newErrors);
        return isValid;
    };

    // تابع reset فرم
    const resetForm = () => {
        setFormEvent({
            userId: user.id,
            userName: user.fullName,
            eventName: '',
            eventPlace: '',
            observer: '',
            eventText: '',
            interpretation: '',
            score: '',
            feedbackDescription: '',
            created_At: '',
        });
        setSelectedFeedbacks([]);
        setError({
            eventName: '',
            eventPlace: '',
            observer: '',
            eventText: '',
            interpretation: '',
            score: '',
        });
        setFocusedField(null);
    };

    // تابع toggle انتخاب فیدبک
    const toggleFeedback = (feedback: FeedbackItem) => {
        const isSelected = selectedFeedbacks.some(f => f.id === feedback.id);
        if (isSelected) {
            setSelectedFeedbacks(selectedFeedbacks.filter(f => f.id !== feedback.id));
        } else {
            setSelectedFeedbacks([...selectedFeedbacks, feedback]);
        }
    };

    // ثبت رویداد جدید
    const SubmitAdd = () => {
        if (!validation(formEvent)) {
            Toast.show('لطفا تمام مقادیر را به درستی وارد کنید.', {
                duration: 2000,
                backgroundColor: '#f39c12',
                animation: true,
                containerStyle: { borderRadius: 10 },
            });
            return;
        }

        // تبدیل فیدبک‌های انتخاب شده به JSON (شامل id و title)
        const feedbackJson = JSON.stringify(selectedFeedbacks);

        db.transaction(
            (tx: any) => {
                tx.executeSql(
                    `INSERT INTO events 
                    (userId, userName, eventName, eventPlace, observer, eventText, interpretation, score, feedbackDescription, feedback, created_At) 
                    VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
                    [
                        formEvent.userId,
                        formEvent.userName,
                        formEvent.eventName,
                        formEvent.eventPlace,
                        formEvent.observer,
                        formEvent.eventText,
                        formEvent.interpretation,
                        formEvent.score,
                        formEvent.feedbackDescription,
                        feedbackJson,
                        new Date().toISOString()
                    ]
                );
                reRender();
                Toast.show('رویداد با موفقیت اضافه شد', {
                    duration: 2000,
                    backgroundColor: '#27ae60',
                    animation: true,
                    containerStyle: { borderRadius: 10 },
                });
                resetForm();
                onClose();
            },
            (error: any) => {
                console.log('Error adding event:', error);
                Toast.show('خطا در ثبت رویداد', {
                    duration: 2000,
                    backgroundColor: '#e74c3c',
                    animation: true,
                    containerStyle: { borderRadius: 10 },
                });
            }
        );
    };

    // ویرایش رویداد
    const submitEdit = () => {
        if (!validation(formEvent)) {
            Toast.show('لطفا تمام مقادیر را به درستی وارد کنید.', {
                duration: 2000,
                backgroundColor: '#f39c12',
                animation: true,
                containerStyle: { borderRadius: 10 },
            });
            return;
        }

        const feedbackJson = JSON.stringify(selectedFeedbacks);

        db.transaction(
            (tx: any) => {
                tx.executeSql(
                    `UPDATE events SET 
                    eventName = ?, 
                    eventPlace = ?, 
                    observer = ?, 
                    eventText = ?, 
                    interpretation = ?, 
                    score = ?, 
                    feedbackDescription = ?, 
                    feedback = ? 
                    WHERE id = ?`,
                    [
                        formEvent.eventName,
                        formEvent.eventPlace,
                        formEvent.observer,
                        formEvent.eventText,
                        formEvent.interpretation,
                        formEvent.score,
                        formEvent.feedbackDescription,
                        feedbackJson,
                        eventData.id
                    ]
                );
                reRender();
                Toast.show('رویداد با موفقیت ویرایش شد', {
                    duration: 2000,
                    backgroundColor: '#f39c12',
                    animation: true,
                    containerStyle: { borderRadius: 10 },
                });
                resetForm();
                onClose();
            },
            (error: any) => {
                console.log('Error updating event:', error);
                Toast.show('خطا در ویرایش رویداد', {
                    duration: 2000,
                    backgroundColor: '#e74c3c',
                    animation: true,
                    containerStyle: { borderRadius: 10 },
                });
            }
        );
    };

    // تابع بستن modal
    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <Modal visible={open} onDismiss={handleClose} animationType="slide">
            <Block style={styles.container}>
                {/* هدر */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                        <FontAwesome name="close" size={22} color="#e74c3c" />
                    </TouchableOpacity>

                    <View style={styles.headerContent}>
                        <View style={styles.userInfo}>
                            <MaterialCommunityIcons name="account-circle" size={45} color="#3498db" />
                            <View style={styles.userDetails}>
                                <Text font="IranSans" style={styles.userName}>
                                    {user.fullName}
                                </Text>
                                <Text font="IranSans" style={styles.userMajor}>
                                    {user.major} - ترم {user.semester}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <Text font="IranSans" style={styles.headerTitle}>
                        {eventData ? 'ویرایش رویداد' : 'ثبت رویداد جدید'}
                    </Text>
                </View>

                <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                    {/* نام رویداد */}
                    <View style={styles.inputContainer}>
                        <Text font="IranSans" style={styles.inputLabel}>
                            <MaterialCommunityIcons name="tag" size={16} color="#3498db" /> نام رویداد
                        </Text>
                        <Input
                            onFocus={() => handleFocus('eventName')}
                            onBlur={handleBlur}
                            onChangeText={(eventName) => setFormEvent({ ...formEvent, eventName })}
                            style={[
                                styles.input,
                                { borderColor: getBorderColor('eventName') }
                            ]}
                            textAlign="right"
                            noBorder
                            value={formEvent.eventName}
                            placeholder="نام رویداد را وارد کنید"
                        />
                        {error.eventName ? (
                            <Text font="IranSans" style={styles.errorText}>{error.eventName}</Text>
                        ) : null}
                    </View>

                    {/* محل رویداد */}
                    <View style={styles.inputContainer}>
                        <Text font="IranSans" style={styles.inputLabel}>
                            <MaterialCommunityIcons name="map-marker" size={16} color="#e74c3c" /> محل رویداد
                        </Text>
                        <Input
                            onFocus={() => handleFocus('eventPlace')}
                            onBlur={handleBlur}
                            onChangeText={(eventPlace) => setFormEvent({ ...formEvent, eventPlace })}
                            style={[
                                styles.input,
                                { borderColor: getBorderColor('eventPlace') }
                            ]}
                            noBorder
                            textAlign="right"
                            value={formEvent.eventPlace}
                            placeholder="محل رویداد را وارد کنید"
                        />
                        {error.eventPlace ? (
                            <Text font="IranSans" style={styles.errorText}>{error.eventPlace}</Text>
                        ) : null}
                    </View>

                    {/* نام مشاهده‌گر */}
                    <View style={styles.inputContainer}>
                        <Text font="IranSans" style={styles.inputLabel}>
                            <MaterialCommunityIcons name="account-eye" size={16} color="#9b59b6" /> نام مشاهده‌گر
                        </Text>
                        <Input
                            onFocus={() => handleFocus('observer')}
                            onBlur={handleBlur}
                            onChangeText={(observer) => setFormEvent({ ...formEvent, observer })}
                            value={formEvent.observer}
                            style={[
                                styles.input,
                                { borderColor: getBorderColor('observer') }
                            ]}
                            noBorder
                            textAlign="right"
                            placeholder="نام مشاهده‌گر را وارد کنید"
                        />
                        {error.observer ? (
                            <Text font="IranSans" style={styles.errorText}>{error.observer}</Text>
                        ) : null}
                    </View>

                    {/* شرح رویداد */}
                    <View style={styles.inputContainer}>
                        <Text font="IranSans" style={styles.inputLabel}>
                            <MaterialCommunityIcons name="text-box" size={16} color="#f39c12" /> شرح رویداد
                        </Text>
                        <Input
                            onFocus={() => handleFocus('eventText')}
                            onBlur={handleBlur}
                            onChangeText={(eventText) => setFormEvent({ ...formEvent, eventText })}
                            value={formEvent.eventText}
                            multiline
                            numberOfLines={4}
                            style={[
                                styles.textArea,
                                { borderColor: getBorderColor('eventText') }
                            ]}
                            noBorder
                            textAlign="right"
                            placeholder="شرح رویداد را وارد کنید"
                        />
                        {error.eventText ? (
                            <Text font="IranSans" style={styles.errorText}>{error.eventText}</Text>
                        ) : null}
                    </View>

                    {/* تفسیر */}
                    <View style={styles.inputContainer}>
                        <Text font="IranSans" style={styles.inputLabel}>
                            <MaterialCommunityIcons name="lightbulb" size={16} color="#27ae60" /> تفسیر
                        </Text>
                        <Input
                            onFocus={() => handleFocus('interpretation')}
                            onBlur={handleBlur}
                            onChangeText={(interpretation) => setFormEvent({ ...formEvent, interpretation })}
                            value={formEvent.interpretation}
                            multiline
                            numberOfLines={4}
                            style={[
                                styles.textArea,
                                { borderColor: getBorderColor('interpretation') }
                            ]}
                            noBorder
                            textAlign="right"
                            placeholder="تفسیر خود را وارد کنید"
                        />
                        {error.interpretation ? (
                            <Text font="IranSans" style={styles.errorText}>{error.interpretation}</Text>
                        ) : null}
                    </View>

                    {/* عملکرد (Score) */}
                    <View style={styles.sectionContainer}>
                        <Text font="IranSans" style={styles.sectionTitle}>
                            <MaterialCommunityIcons name="star" size={18} color="#f39c12" /> عملکرد
                        </Text>
                        <View style={styles.scoreContainer}>
                            {scoreOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.id}
                                    style={[
                                        styles.scoreOption,
                                        formEvent.score === option.label && {
                                            backgroundColor: option.color,
                                            borderColor: option.color,
                                        }
                                    ]}
                                    onPress={() => setFormEvent({ ...formEvent, score: option.label })}
                                >
                                    <Text
                                        font="IranSans"
                                        style={[
                                            styles.scoreOptionText,
                                            formEvent.score === option.label && { color: '#fff' }
                                        ]}
                                    >
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        {error.score ? (
                            <Text font="IranSans" style={styles.errorText}>{error.score}</Text>
                        ) : null}
                    </View>

                    {/* توضیح بازخورد */}
                    <View style={styles.inputContainer}>
                        <Text font="IranSans" style={styles.inputLabel}>
                            <MaterialCommunityIcons name="comment-text" size={16} color="#3498db" /> توضیح بازخورد
                        </Text>
                        <Input
                            onFocus={() => handleFocus('feedbackDescription')}
                            onBlur={handleBlur}
                            onChangeText={(feedbackDescription) => setFormEvent({ ...formEvent, feedbackDescription })}
                            value={formEvent.feedbackDescription}
                            multiline
                            numberOfLines={4}
                            style={[
                                styles.textArea,
                                { borderColor: getBorderColor('feedbackDescription') }
                            ]}
                            noBorder
                            textAlign="right"
                            placeholder="توضیحات تکمیلی بازخورد (اختیاری)"
                        />
                    </View>

                    {/* بازخوردها */}
                    <View style={styles.feedbackSection}>
                        <Text font="IranSans" style={styles.sectionTitle}>
                            <MaterialCommunityIcons name="comment-check" size={18} color="#27ae60" /> بازخورد کوتاه
                        </Text>

                        {loadingFeedbacks ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="small" color="#3498db" />
                                <Text font="IranSans" style={styles.loadingText}>در حال بارگذاری...</Text>
                            </View>
                        ) : (
                            <View style={styles.feedbackChipsContainer}>
                                {feedbacks.map((item) => {
                                    const isSelected = selectedFeedbacks.some(f => f.id === item.id);
                                    return (
                                        <TouchableOpacity
                                            key={item.id}
                                            style={[
                                                styles.feedbackChip,
                                                isSelected && styles.feedbackChipSelected
                                            ]}
                                            onPress={() => toggleFeedback(item)}
                                        >
                                            {isSelected && (
                                                <MaterialCommunityIcons name="check" size={16} color="#fff" />
                                            )}
                                            <Text
                                                font="IranSans"
                                                style={[
                                                    styles.feedbackChipText,
                                                    isSelected && styles.feedbackChipTextSelected
                                                ]}
                                            >
                                                {item.title}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        )}

                        {selectedFeedbacks.length > 0 && (
                            <View style={styles.selectedFeedbacksInfo}>
                                <Text font="IranSans" style={styles.selectedCountText}>
                                    {selectedFeedbacks.length} بازخورد انتخاب شده
                                </Text>
                            </View>
                        )}
                    </View>

                    <View style={{ height: 30 }} />
                </ScrollView>

                {/* دکمه ثبت */}
                <View style={styles.submitContainer}>
                    <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={handleClose}
                    >
                        <Text font="IranSans" style={styles.cancelButtonText}>انصراف</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.submitButton}
                        onPress={eventData ? submitEdit : SubmitAdd}
                    >
                        <MaterialCommunityIcons name={eventData ? "pencil" : "plus"} size={20} color="#fff" />
                        <Text font="IranSans" style={styles.submitButtonText}>
                            {eventData ? 'ویرایش رویداد' : 'ثبت رویداد'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </Block>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f6fa',
    },
    header: {
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 20,
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
    },
    closeButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        padding: 8,
        backgroundColor: 'rgba(231, 76, 60, 0.1)',
        borderRadius: 20,
        zIndex: 10,
    },
    headerContent: {
        alignItems: 'flex-end',
    },
    userInfo: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
    },
    userDetails: {
        marginRight: 12,
        alignItems: 'flex-end',
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2c3e50',
    },
    userMajor: {
        fontSize: 13,
        color: '#7f8c8d',
        marginTop: 2,
    },
    headerTitle: {
        fontSize: 16,
        color: '#3498db',
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 15,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    inputContainer: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        color: '#2c3e50',
        marginBottom: 8,
        textAlign: 'right',
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontFamily: 'IranSans',
        borderWidth: 1.5,
        borderColor: '#ecf0f1',
    },
    textArea: {
        backgroundColor: '#fff',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingTop: 12,
        minHeight: 100,
        textAlignVertical: 'top',
        fontFamily: 'IranSans',
        borderWidth: 1.5,
        borderColor: '#ecf0f1',
    },
    errorText: {
        fontSize: 12,
        color: '#e74c3c',
        textAlign: 'right',
        marginTop: 4,
    },
    sectionContainer: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 15,
        color: '#2c3e50',
        marginBottom: 12,
        textAlign: 'right',
        fontWeight: 'bold',
    },
    scoreContainer: {
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        gap: 8,
    },
    scoreOption: {
        flex: 1,
        paddingVertical: 14,
        paddingHorizontal: 8,
        borderRadius: 12,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#ecf0f1',
        alignItems: 'center',
    },
    scoreOptionText: {
        fontSize: 13,
        color: '#2c3e50',
        fontWeight: '600',
    },
    feedbackSection: {
        marginBottom: 20,
    },
    loadingContainer: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        gap: 10,
    },
    loadingText: {
        fontSize: 14,
        color: '#7f8c8d',
    },
    feedbackChipsContainer: {
        flexDirection: 'row-reverse',
        flexWrap: 'wrap',
        gap: 10,
    },
    feedbackChip: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 25,
        backgroundColor: '#fff',
        borderWidth: 1.5,
        borderColor: '#ecf0f1',
        gap: 6,
    },
    feedbackChipSelected: {
        backgroundColor: '#27ae60',
        borderColor: '#27ae60',
    },
    feedbackChipText: {
        fontSize: 13,
        color: '#2c3e50',
    },
    feedbackChipTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
    selectedFeedbacksInfo: {
        marginTop: 12,
        padding: 10,
        backgroundColor: 'rgba(39, 174, 96, 0.1)',
        borderRadius: 8,
        alignItems: 'center',
    },
    selectedCountText: {
        fontSize: 13,
        color: '#27ae60',
        fontWeight: '600',
    },
    submitContainer: {
        flexDirection: 'row-reverse',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#ecf0f1',
        gap: 12,
    },
    submitButton: {
        flex: 2,
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#3498db',
        paddingVertical: 14,
        borderRadius: 12,
        gap: 8,
    },
    submitButtonText: {
        fontSize: 16,
        color: '#fff',
        fontWeight: 'bold',
    },
    cancelButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ecf0f1',
        paddingVertical: 14,
        borderRadius: 12,
    },
    cancelButtonText: {
        fontSize: 15,
        color: '#7f8c8d',
        fontWeight: '600',
    },
});

export default ModalAddEvent;