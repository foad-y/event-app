import { IconButton } from "@react-native-material/core";
import React, { useEffect, useState } from "react";
import { View, TouchableWithoutFeedback, TouchableOpacity } from "react-native";
import { Block, Text } from '../components'
import { useTheme } from "../hooks";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import ModalDeleteUser from "./ModalDeleteUser";
import ModalDetails from "./ModalDetails";
import Toast from "react-native-root-toast";

type EventTypeProps = {
  db: any;
  data: {
    id: number,
    userId: number,
    userName: string,
    eventName: string,
    workPlace: string | null,
    eventPlace: string | null,
    observer: string,
    eventText: string | null,
    interpretation: string | null,
    score: number,
    created_At: string
  };
  reRender: () => void;
  openDetails: () => void;
  setEditData: any,
  open : any,
  onClose : any,
 User : any, 
}

const Event = ({ db, data,  reRender, setEditData , User}: EventTypeProps) => {

  const { sizes } = useTheme();
  const [validationForDelete, setValidationForDelete] = useState<boolean>(false);
  const [press, setPress] = useState<boolean>(false);
  const [openDetailsData, setOpenDetailsData] = useState(null);
  
  const handleDeleteEvent = () => {
    db.transaction(
      (tx: any) => {
        tx.executeSql("delete from events where id = ?", [data.id]);
        reRender();
        Toast.show('رویداد با موفقیت حذف شد ', {
          duration: 2000,
          backgroundColor: '#ff3838',
          animation: true,
          containerStyle : {borderRadius : 10}
        });
        setValidationForDelete(false);
      },
      null,
    );
  }

  const handleCloseModal = () => {
    setOpenDetailsData(null);
    setPress(false);
  }

  useEffect(()=>{
      if(press)
        setOpenDetailsData(data);
  }, [data, press])
  
  return (
    <View>
      <TouchableWithoutFeedback onPress={() => setPress(true)} >
        <Block card style={{ flexDirection: 'row-reverse', justifyContent: 'space-between' }} padding={sizes.sm} marginTop={sizes.sm}>
      
          <View style={{ width: '68%' }} >
            <Text
              font="IranSans"
              style={{ padding: 6, textAlign: 'right' }}
              size={22}
              marginTop={sizes.s}
              transform="uppercase"
              marginLeft={sizes.xs}
            >
              {data.eventName}
            </Text>

          </View>
          <View style={{ flexDirection: 'row' }} >
            <TouchableOpacity >
              <IconButton onPress={() => setValidationForDelete(true)} icon={props => <Icon name="delete" {...props} />} color='red' />
            </TouchableOpacity>
            <TouchableOpacity>
              <IconButton onPress={() => setEditData(data)} icon={props => <Icon name="pencil" {...props} />} color='#f9ca24' />
            </TouchableOpacity>
          </View>

          <ModalDeleteUser  Title='ایا از حذف رویداد اطمینان دارید؟' open={validationForDelete} onClose={() => setValidationForDelete(false)} handleDelete={handleDeleteEvent} />
        </Block>
      </TouchableWithoutFeedback>
      <ModalDetails user={User} editData={() => setEditData(data)} data={openDetailsData} onClose={handleCloseModal}  />
    </View>
  )
};

export default Event;