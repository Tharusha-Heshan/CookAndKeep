import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/** Details only ever receives the meal id; it loads its own data. */
export type DetailsParams = { mealId: string };

export type AuthStackParamList = {
  Login: { registeredName?: string } | undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  Details: DetailsParams;
};

export type FavouritesStackParamList = {
  Favourites: undefined;
  Details: DetailsParams;
};

export type AppTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppTabParamList>;
};

/* ---------- Screen prop helpers ---------- */

export type AuthScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type HomeScreenProps<T extends keyof HomeStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<HomeStackParamList, T>,
    BottomTabScreenProps<AppTabParamList>
  >;

export type FavouritesScreenProps<T extends keyof FavouritesStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<FavouritesStackParamList, T>,
    BottomTabScreenProps<AppTabParamList>
  >;

export type ProfileScreenProps = BottomTabScreenProps<
  AppTabParamList,
  'ProfileTab'
>;

/** Makes useNavigation() typed everywhere without generics. */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
