import {  DialogHeader } from "@react-native-material/core";
import React from "react";
import { View } from "react-native";
import Modal from "react-native-modal";
import { Button, Text } from "../components";
import { useTheme } from "../hooks";

type PropsModalDeleteUser = {
    onClose: any,
    open: boolean,
    Title : string,
    handleDelete: () => void,
}

const ModalDeleteUser = ({ open, onClose , Title, handleDelete  }: PropsModalDeleteUser) => {
  const {gradients} = useTheme();

    return (
        <Modal isVisible={open} onDismiss={onClose}>
            <View
                style={{
                    backgroundColor: "#fff",
                    borderRadius: 10
                }}>
                <View style={{ alignItems: 'center', marginTop: 10 }} >
                    <DialogHeader title={Title}  />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', marginVertical: 20 }} >
                    <Button
                    gradient={gradients.danger}
                        style={{ margin: 10, paddingHorizontal: 20 , width : '50%' }}
                    onPress={handleDelete}
                    >
                        <Text color='#fff' font="Yekan" size={18} >حذف</Text>
                    </Button>
                    <Button
                    gradient={gradients.info}
                        style={{ margin: 10, paddingHorizontal: 20 ,width : '50%' }}
                        onPress={onClose}
                        
                    >
                        <Text color='#fff' font="Yekan" size={18} >لغو</Text>
                    </Button>
                </View>
            </View>
        </Modal>
    )
}

export default ModalDeleteUser;