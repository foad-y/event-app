import * as SQLite from "expo-sqlite";

export default function openDatabase() {
  if (Platform.OS === "web") {
    return {
      transaction: () => {
        return {
          executeSql: () => { },
        };
      },
    };
  }
  return SQLite.openDatabase("event.db");
}
