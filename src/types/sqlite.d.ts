declare module 'react-native-sqlite-storage' {
  export interface SQLiteDatabase {
    executeSql(
      sql: string,
      values?: any[],
      successCallback?: (result: any) => void,
      errorCallback?: (error: any) => void
    ): Promise<any>;
    transaction(
      fn: (tx: any) => void,
      error?: (err: any) => void,
      success?: () => void
    ): void;
    close(success?: () => void, error?: (err: any) => void): void;
    exec(
      queries: Array<{ sql: string; args: any[] }>,
      isReadOnly: boolean,
      callback: (result: any) => void
    ): void;
  }

  export interface DatabaseStatic {
    DEBUG(enable: boolean): void;
    enablePromise(enable: boolean): void;
    openDatabase(
      options: {
        name: string;
        location?: string;
        createFromLocation?: undefined;
      },
      successCallback?: (db: SQLiteDatabase) => void,
      errorCallback?: (err: any) => void
    ): Promise<SQLiteDatabase>;
  }

  const SQLite: DatabaseStatic;
  export default SQLite;
}
