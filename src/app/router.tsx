/* eslint-disable react-refresh/only-export-components */
import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from './AppShell';

const Onboarding = lazy(() => import('@/screens/OnboardingScreen/OnboardingScreen'));
const Explore = lazy(() => import('@/screens/ExploreScreen/ExploreScreen'));
const Search = lazy(() => import('@/screens/SearchScreen/SearchScreen'));
const City = lazy(() => import('@/screens/CityScreen/CityScreen'));
const Hotel = lazy(() => import('@/screens/HotelScreen/HotelScreen'));
const Room = lazy(() => import('@/screens/RoomScreen/RoomScreen'));
const RoomReports = lazy(() => import('@/screens/RoomReportsScreen/RoomReportsScreen'));
const Compare = lazy(() => import('@/screens/CompareScreen/CompareScreen'));
const Report = lazy(() => import('@/screens/ReportScreen/ReportScreen'));
const ReportSuccess = lazy(() => import('@/screens/ReportSuccessScreen/ReportSuccessScreen'));
const Saved = lazy(() => import('@/screens/SavedScreen/SavedScreen'));
const Activity = lazy(() => import('@/screens/ActivityScreen/ActivityScreen'));
const Me = lazy(() => import('@/screens/MeScreen/MeScreen'));
const MyReports = lazy(() => import('@/screens/MyReportsScreen/MyReportsScreen'));
const Badges = lazy(() => import('@/screens/BadgesScreen/BadgesScreen'));
const Settings = lazy(() => import('@/screens/SettingsScreen/SettingsScreen'));
const Debug = lazy(() => import('@/screens/DebugScreen/DebugScreen'));
const NotFound = lazy(() => import('@/screens/NotFoundScreen/NotFoundScreen'));

/** All routes from docs/03-information-architecture.md. */
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/onboarding', element: <Onboarding /> },
      { path: '/', element: <Explore /> },
      { path: '/search', element: <Search /> },
      { path: '/city/:cityId', element: <City /> },
      { path: '/hotel/:hotelId', element: <Hotel /> },
      { path: '/hotel/:hotelId/floor/:floor', element: <Hotel /> },
      { path: '/room/:roomId', element: <Room /> },
      { path: '/room/:roomId/reports', element: <RoomReports /> },
      { path: '/compare', element: <Compare /> },
      { path: '/report', element: <Report /> },
      { path: '/report/success', element: <ReportSuccess /> },
      { path: '/saved', element: <Saved /> },
      { path: '/activity', element: <Activity /> },
      { path: '/me', element: <Me /> },
      { path: '/me/reports', element: <MyReports /> },
      { path: '/me/badges', element: <Badges /> },
      { path: '/settings', element: <Settings /> },
      { path: '/debug', element: <Debug /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
