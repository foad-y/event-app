/* eslint-disable prettier/prettier */
import React, { useState } from 'react';
import { TouchableWithoutFeedback, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/core';
import Text from './Text';
import Block from './Block';
import { useTheme } from '../hooks';
import { IconButton } from "@react-native-material/core";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import ModalDeleteUser from '../screens/ModalDeleteUser';
import ModalUser from '../screens/ModalUser';
import Toast from 'react-native-root-toast';
import { UserStudentType } from '../screens/Users';

interface PropsUserType {
    user: UserStudentType,
    db: any,
    reRender: () => void,
    exitToBack: () => void
}

const User = ({ user, db, reRender, exitToBack }: PropsUserType) => {
    const navigation = useNavigation();
    const { colors, gradients, sizes } = useTheme();
    const [validationForDelete, setValidationForDelete] = useState<boolean>(false);
    const [dataForEdit, setDataForEdit] = useState<boolean>(false);

    const handleEvent = () => {
        exitToBack();
        navigation.navigate("Events", { user });
    };

    const handleDelete = (id: number) => {
        db.transaction(
            (tx: any) => {
                tx.executeSql("delete from users where id = ?", [id]);
                tx.executeSql("delete from events where userId = ?", [id]);
                reRender();
                Toast.show('کاربر با موفقیت حذف شد ', {
                    duration: 2000,
                    backgroundColor: '#ff3838',
                    animation: true,
                    containerStyle: { borderRadius: 10 }
                });
                setValidationForDelete(false);
            },
            null,
        );
    };

    // تولید رنگ آواتار بر اساس نام
    const getAvatarColor = (name: string) => {
        const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#10b981', '#3b82f6'];
        const index = name?.charCodeAt(0) % colors.length || 0;
        return colors[index];
    };

    // گرفتن حرف اول نام
    const getInitials = (name: string) => {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    };

    return (
        <TouchableWithoutFeedback onPress={handleEvent}>
            <Block
                card
                style={styles.cardContainer}
                padding={sizes.sm}
                marginTop={sizes.sm}
            >
                {/* بخش بالا - اطلاعات اصلی */}
                <View style={styles.topSection}>
                    {/* آواتار */}
                    <View style={[styles.avatar, { backgroundColor: getAvatarColor(user.fullName) }]}>
                        <Text style={styles.avatarText}>
                            {getInitials(user.fullName)}
                        </Text>
                    </View>

                    {/* اطلاعات کاربر */}
                    <View style={styles.userInfo}>
                        <Text
                            font='IranSans'
                            size={18}
                            bold
                            style={styles.userName}
                        >
                            {user.fullName}
                        </Text>

                        <Text
                            font='IranSans'
                            size={13}
                            color='gray'
                            style={styles.userMajor}
                        >
                            {user.major} - ترم {user.semester}
                        </Text>
                    </View>

                    {/* دکمه‌های عملیات */}
                    <View style={styles.actionButtons}>
                        <TouchableOpacity>
                            <IconButton
                                onPress={() => setDataForEdit(true)}
                                icon={props => <Icon name="pencil" {...props} />}
                                color='#f59e0b'
                            />
                        </TouchableOpacity>
                        <TouchableOpacity>
                            <IconButton
                                onPress={() => setValidationForDelete(true)}
                                icon={props => <Icon name="delete" {...props} />}
                                color='#ef4444'
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* خط جداکننده */}
                <View style={styles.divider} />

                {/* بخش پایین - اطلاعات تماس و آمار */}
                <View style={styles.bottomSection}>
                    {/* شماره تلفن */}
                    <View style={styles.infoItem}>
                      <View style={[styles.iconContainer, { backgroundColor: '#dbeafe' }]}>
                          <Icon name="phone" size={16} color="#3b82f6" />
                      </View>
                      <Text font='IranSans' size={13} color='#374151' style={styles.infoText}>
                          {user.phoneNumber 
                              ? user.phoneNumber.replace(/^98/, '0') 
                              : 'ثبت نشده'
                          }
                      </Text>
                    </View>

                    {/* تعداد رویدادها - placeholder */}
                    <View style={styles.infoItem}>
                        <View style={[styles.iconContainer, { backgroundColor: '#dcfce7' }]}>
                            <Icon name="calendar-check" size={16} color="#22c55e" />
                        </View>
                        <Text font='IranSans' size={13} color='#374151' style={styles.infoText}>
                            مشاهده رویدادها
                        </Text>
                    </View>

                    {/* فلش برای رفتن به جزئیات */}
                    <View style={styles.arrowContainer}>
                        <Icon name="chevron-left" size={24} color="#9ca3af" />
                    </View>
                </View>

                {/* مودال‌ها */}
                <ModalDeleteUser
                    Title='آیا از حذف دانشجو اطمینان دارید؟'
                    open={validationForDelete}
                    onClose={() => setValidationForDelete(false)}
                    handleDelete={() => handleDelete(user.id)}
                />

                <ModalUser
                    open={dataForEdit}
                    onClose={() => setDataForEdit(false)}
                    db={db}
                    reRender={reRender}
                    user={user}
                />
            </Block>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        flexDirection: 'column',
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    topSection: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    userInfo: {
        flex: 1,
        paddingHorizontal: 12,
        alignItems: 'flex-end',
    },
    userName: {
        textAlign: 'right',
        marginBottom: 4,
    },
    userMajor: {
        textAlign: 'right',
    },
    actionButtons: {
        flexDirection: 'row',
    },
    divider: {
        height: 1,
        backgroundColor: '#e5e7eb',
        marginVertical: 12,
    },
    bottomSection: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 16,
    },
    infoItem: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        marginLeft: 10,
        gap: 6,
    },
    iconContainer: {
        width: 28,
        height: 28,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoText: {
        textAlign: 'right',
    },
    arrowContainer: {
        marginLeft: 'auto',
    },
});

export default User;