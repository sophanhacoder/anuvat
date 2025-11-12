import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { getClassroomDetails, getClassroomAssignments, getClassroomMaterials } from '../api';
import { COLORS } from '../constants/colors';

export default function ClassroomDetail({ route, navigation }) {
  const { classroomId } = route.params;
  const [classroom, setClassroom] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [activeTab, setActiveTab] = useState('stream');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [classroomRes, assignmentsRes, materialsRes] = await Promise.all([
        getClassroomDetails(classroomId),
        getClassroomAssignments(classroomId),
        getClassroomMaterials(classroomId),
      ]);

      setClassroom(classroomRes?.classroom || classroomRes);
      setAssignments(assignmentsRes?.assignments || assignmentsRes || []);
      setMaterials(materialsRes?.materials || materialsRes || []);
    } catch (error) {
      console.log('Error fetching classroom:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const renderAssignment = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('AssignmentDetail', { assignmentId: item.id })}
    >
      <View style={styles.assignmentHeader}>
        <Text style={styles.assignmentIcon}>📝</Text>
        <View style={styles.assignmentInfo}>
          <Text style={styles.assignmentTitle}>{item.title || item.name}</Text>
          <Text style={styles.assignmentDue}>
            {item.dueDate ? `Due ${item.dueDate}` : 'No due date'}
          </Text>
        </View>
        {item.points && (
          <Text style={styles.points}>{item.points} pts</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderMaterial = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.materialRow}>
        <Text style={styles.materialIcon}>📄</Text>
        <Text style={styles.materialTitle}>{item.title || item.name}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Banner */}
      <View style={styles.banner}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.bannerContent}>
          <Text style={styles.className}>{classroom?.name || classroom?.className}</Text>
          <Text style={styles.classTeacher}>{classroom?.teacher || classroom?.lecturer}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {['stream', 'classwork', 'people'].map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <FlatList
        data={activeTab === 'classwork' ? assignments : activeTab === 'stream' ? materials : []}
        renderItem={activeTab === 'classwork' ? renderAssignment : renderMaterial}
        keyExtractor={(item, index) => item.id || index.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>
              {activeTab === 'classwork' ? '📝' : activeTab === 'stream' ? '📢' : '👥'}
            </Text>
            <Text style={styles.emptyText}>
              {activeTab === 'classwork' 
                ? 'No assignments yet' 
                : activeTab === 'stream' 
                ? 'No materials yet' 
                : 'No members to show'}
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  banner: {
    backgroundColor: COLORS.primary,
    padding: 20,
    paddingTop: 60,
    paddingBottom: 24,
  },
  backButton: {
    marginBottom: 16,
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.white,
  },
  bannerContent: {
    marginLeft: 4,
  },
  className: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  classTeacher: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  activeTabText: {
    color: COLORS.primary,
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  assignmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assignmentIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  assignmentInfo: {
    flex: 1,
  },
  assignmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  assignmentDue: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  points: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  materialRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  materialIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  materialTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.text,
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
});
