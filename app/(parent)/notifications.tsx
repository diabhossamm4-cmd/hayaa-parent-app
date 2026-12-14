/**
 * Notifications Screen
 * View and manage notifications
 */

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useResponsive } from '../../src/hooks/useResponsive';
import { useAppDispatch, useAppSelector } from '../../src/store/hooks';
import {
  deleteNotification,
  fetchMoreNotifications,
  fetchNotifications,
  markAllAsRead,
  markAsRead,
  selectNotifications,
  selectNotificationsCurrentPage,
  selectNotificationsError,
  selectNotificationsLastPage,
  selectNotificationsLoading,
  selectNotificationsLoadingMore,
  selectUnreadCount,
} from '../../src/store/slices/notificationsSlice';

export default function NotificationsScreen() {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { isSmallScreen, padding, fontSize, iconSize, cardBorderRadius } = useResponsive();

  // RTL Support
  const isRTL = i18n.language?.startsWith("ar");
  const dirRow = { flexDirection: isRTL ? "row-reverse" as const : "row" as const };
  const alignText = { textAlign: isRTL ? "right" as const : "left" as const };
  const marginStart = isRTL ? { marginRight: 12 } : { marginLeft: 12 };

  const notifications = useAppSelector(selectNotifications);
  const unreadCount = useAppSelector(selectUnreadCount);
  const isLoading = useAppSelector(selectNotificationsLoading);
  const isLoadingMore = useAppSelector(selectNotificationsLoadingMore);
  const currentPage = useAppSelector(selectNotificationsCurrentPage);
  const lastPage = useAppSelector(selectNotificationsLastPage);
  const error = useAppSelector(selectNotificationsError);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const hasMore = currentPage < lastPage;

  const handleLoadMore = () => {
    if (!isLoadingMore && hasMore) {
      dispatch(fetchMoreNotifications(currentPage + 1));
    }
  };

  useEffect(() => {
    dispatch(fetchNotifications());
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await dispatch(fetchNotifications());
    setIsRefreshing(false);
  }, [dispatch]);

  const handleNotificationPress = (notification: any) => {
    // Mark as read
    if (!notification.isRead) {
      dispatch(markAsRead(notification.id));
    }

    // Navigate if has action URL
    if (notification.actionUrl) {
      router.push(notification.actionUrl);
    }
  };

  const handleDelete = (notificationId: string) => {
    dispatch(deleteNotification(notificationId));
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead());
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'session_reminder':
        return 'calendar';
      case 'payment_due':
        return 'card';
      case 'progress_report':
        return 'stats-chart';
      case 'invitation':
        return 'mail';
      case 'emergency':
        return 'alert-circle';
      default:
        return 'notifications';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return '#EF4444';
      case 'high':
        return '#F59E0B';
      case 'medium':
        return '#3B82F6';
      case 'low':
        return '#6B7280';
      default:
        return '#6B7280';
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1, backgroundColor: '#fff' }}>
      {/* Top Header with Back Button */}
      <View style={[{ backgroundColor: '#fff', paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 12 : 16, alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#fff' }, dirRow]}>
        <TouchableOpacity
          onPress={() => router.replace('/(parent)/home')}
          style={{ width: isSmallScreen ? 36 : 40, height: isSmallScreen ? 36 : 40, borderRadius: 20, borderWidth: 2, borderColor: '#2563EB', alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={iconSize.md} color="#2563EB" />
        </TouchableOpacity>
        <Text style={{ flex: 1, textAlign: 'center', fontSize: fontSize.lg, fontWeight: 'bold', color: '#111827' }}>
          {isRTL ? 'الإشعارات' : 'Notifications'}
        </Text>
        <View style={{ width: isSmallScreen ? 36 : 40 }} />
      </View>

      {/* Unread count bar */}
      {unreadCount > 0 && (
        <View style={[{ backgroundColor: '#fff', paddingHorizontal: padding.horizontal, paddingVertical: isSmallScreen ? 10 : 12, alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }, dirRow]}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: '#374151' }}>
            {unreadCount} {t('parent.notifications.unread') || 'unread'}
          </Text>
          <TouchableOpacity onPress={handleMarkAllAsRead}>
            <Text style={{ fontSize: fontSize.sm, fontWeight: '600', color: '#2563EB' }}>
              {t('parent.notifications.markAllRead') || 'Mark all as read'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        style={{ flex: 1, backgroundColor: '#ffffff' }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
          />
        }
      >
        {error && (
          <View style={{ backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca', borderRadius: isSmallScreen ? 10 : 12, padding: padding.card, margin: padding.horizontal }}>
            <Text style={{ color: '#b91c1c', fontSize: fontSize.base }}>{error}</Text>
          </View>
        )}

        <View style={{ padding: padding.horizontal }}>
          {isLoading && notifications.length === 0 ? (
            <View style={{ paddingVertical: isSmallScreen ? 60 : 80, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#2563EB" />
            </View>
          ) : notifications.length === 0 ? (
            <View style={{ paddingVertical: isSmallScreen ? 60 : 80, alignItems: 'center' }}>
              <Ionicons name="notifications-outline" size={iconSize.xl} color="#D1D5DB" />
              <Text style={{ color: '#6b7280', textAlign: 'center', marginTop: isSmallScreen ? 12 : 16, fontSize: fontSize.base }}>
                {t('parent.notifications.noNotifications') || 'No notifications'}
              </Text>
            </View>
          ) : (
            notifications.map((notification) => (
              <TouchableOpacity
                key={notification.id}
                style={[{ 
                  borderRadius: cardBorderRadius, 
                  padding: isSmallScreen ? 14 : 16, 
                  marginBottom: isSmallScreen ? 10 : 12, 
                  backgroundColor: notification.isRead ? '#fff' : '#eff6ff',
                  shadowColor: '#000',
                  shadowOpacity: 0.05,
                  shadowRadius: 4,
                  shadowOffset: { width: 0, height: 2 },
                  elevation: 1
                }, dirRow]}
                onPress={() => handleNotificationPress(notification)}
              >
                {/* Icon */}
                <View
                  style={{ 
                    borderRadius: 20, 
                    padding: isSmallScreen ? 10 : 12, 
                    alignSelf: 'flex-start',
                    backgroundColor: `${getPriorityColor(notification.priority)}20`
                  }}
                >
                  <Ionicons
                    name={getTypeIcon(notification.type) as any}
                    size={iconSize.lg}
                    color={getPriorityColor(notification.priority)}
                  />
                </View>

                {/* Content */}
                <View style={[{ flex: 1 }, marginStart]}>
                  <View style={[{ alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }, dirRow]}>
                    <Text
                      style={[{ 
                        flex: 1, 
                        fontSize: fontSize.base, 
                        fontWeight: '600',
                        color: '#111827'
                      }, alignText]}
                    >
                      {notification.title}
                    </Text>
                    <TouchableOpacity
                      // onPress={() => handleDelete(notification.id)}
                      style={isRTL ? { marginRight: 8 } : { marginLeft: 8 }}
                    >
                      {/* <Ionicons name="close-circle-outline" size={iconSize.md} color="#9CA3AF" /> */}
                    </TouchableOpacity>
                  </View>

                  <Text style={[{ fontSize: fontSize.sm, color: '#4b5563', marginBottom: isSmallScreen ? 10 : 12 }, alignText]}>
                    {notification.message}
                  </Text>

                  <View style={[{ alignItems: 'center', justifyContent: 'space-between' }, dirRow]}>
                    <Text style={{ fontSize: fontSize.xs, color: '#6b7280' }}>
                      {new Date(notification.createdAt).toLocaleString()}
                    </Text>

                    {notification.actionText && (
                      <View style={[{ alignItems: 'center' }, dirRow]}>
                        <Text style={{ fontSize: fontSize.xs, fontWeight: '600', color: '#2563EB', marginRight: isRTL ? 0 : 4, marginLeft: isRTL ? 4 : 0 }}>
                          {notification.actionText}
                        </Text>
                        <Ionicons name={isRTL ? "chevron-back" : "chevron-forward"} size={isSmallScreen ? 10 : 12} color="#2563EB" />
                      </View>
                    )}
                  </View>

                  {!notification.isRead && (
                    <View style={{ position: 'absolute', top: 0, width: 8, height: 8, backgroundColor: '#2563EB', borderRadius: 4, ...(isRTL ? { left: 0 } : { right: 0 }) }} />
                  )}
                </View>
              </TouchableOpacity>
            ))
          )}

          {/* Load More */}
          {hasMore && (
            <TouchableOpacity
              onPress={handleLoadMore}
              disabled={isLoadingMore}
              style={{
                marginTop: 4,
                marginBottom: 16,
                paddingVertical: 14,
                alignItems: 'center',
                borderWidth: 1.5,
                borderColor: '#2563EB',
                borderRadius: cardBorderRadius,
                backgroundColor: '#fff',
              }}
            >
              {isLoadingMore ? (
                <ActivityIndicator size="small" color="#2563EB" />
              ) : (
                <Text style={{ color: '#2563EB', fontWeight: '700', fontSize: fontSize.sm }}>
                  {isRTL ? 'تحميل المزيد' : 'Load More'}
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
