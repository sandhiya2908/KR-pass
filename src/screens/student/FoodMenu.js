import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Image,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../constants/colors';

const FoodMenu = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState(2); // Wednesday (0-indexed)
  const [isEditMode, setIsEditMode] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [editMealData, setEditMealData] = useState({});
  
  const dates = [
    { day: 'MON', date: '16', active: false },
    { day: 'TUE', date: '17', active: false },
    { day: 'WED', date: '18', active: true },
    { day: 'THU', date: '19', active: false },
    { day: 'FRI', date: '20', active: false },
    { day: 'SAT', date: '21', active: false },
  ];

  // Different menus for different days
  const weeklyMenus = {
    0: { // Monday
      meals: [
        {
          id: 1,
          title: 'Breakfast',
          time: '08:00-09:30',
          isLive: false,
          items: [
            { name: 'Idli & Sambar', description: 'South Indian special', tag: null },
            { name: 'Upma', description: 'Sooji rava', tag: null },
          ],
          calories: 380,
        },
        {
          id: 2,
          title: 'Lunch',
          time: '13:00-14:30',
          isLive: false,
          items: [
            { name: 'Rice & Rasam', description: null, tag: null },
            { name: 'Mixed Veg Curry', description: null, tag: null },
            { name: 'Curd Rice', description: null, tag: null },
          ],
          calories: 620,
        },
        {
          id: 3,
          title: 'Dinner',
          time: '20:00-21:30',
          isLive: false,
          items: [
            { name: 'Chapati & Dal', description: null, tag: null },
            { name: 'Veg Pulao', description: null, tag: null },
            { name: 'Salad', description: null, tag: null },
          ],
          calories: 580,
        },
      ]
    },
    1: { // Tuesday
      meals: [
        {
          id: 1,
          title: 'Breakfast',
          time: '08:00-09:30',
          isLive: false,
          items: [
            { name: 'Dosa & Chutney', description: 'Crispy dosa', tag: null },
            { name: 'Pongal', description: 'Sweet dish', tag: 'SPECIAL' },
          ],
          calories: 420,
        },
        {
          id: 2,
          title: 'Lunch',
          time: '13:00-14:30',
          isLive: false,
          items: [
            { name: 'Tomato Rice', description: null, tag: null },
            { name: 'Cauliflower Curry', description: null, tag: null },
            { name: 'Buttermilk', description: null, tag: null },
          ],
          calories: 580,
        },
        {
          id: 3,
          title: 'Dinner',
          time: '20:00-21:30',
          isLive: false,
          items: [
            { name: 'Parotta & Kurma', description: null, tag: null },
            { name: 'Lemon Rice', description: null, tag: null },
            { name: 'Papad', description: null, tag: null },
          ],
          calories: 620,
        },
      ]
    },
    2: { // Wednesday (current)
      meals: [
        {
          id: 1,
          title: 'Breakfast',
          time: '08:00-09:30',
          isLive: true,
          items: [
            { name: 'Masala Poha', description: 'Light & Fluffy with Peanuts', tag: 'HEALTHY' },
            { name: 'Boiled Eggs (2 pcs)', description: 'Rich in Protein', tag: null },
          ],
          calories: 420,
        },
        {
          id: 2,
          title: 'Lunch',
          time: '13:00-14:30',
          isLive: false,
          items: [
            { name: 'Jeera Rice & Dal Tadka', description: null, tag: null },
            { name: 'Tandoori Roti (Butter/Plain)', description: null, tag: null },
            { name: 'Fresh Garden Salad & Curd', description: null, tag: null },
          ],
          calories: 650,
          hasPreordering: true,
        },
        {
          id: 3,
          title: 'Tea & Snacks',
          time: '17:00-18:00',
          isLive: false,
          items: [
            { name: 'Veg Samosa', description: null, tag: null },
            { name: 'Ginger Tea', description: null, tag: null },
          ],
          calories: 280,
        },
        {
          id: 4,
          title: 'Dinner',
          time: '20:00-21:30',
          isLive: false,
          items: [
            { name: 'Paneer Butter Masala', description: null, tag: null },
            { name: 'Rice Kheer (Special Dessert)', description: null, tag: 'SPECIAL' },
          ],
          calories: 580,
        },
      ]
    },
    3: { // Thursday
      meals: [
        {
          id: 1,
          title: 'Breakfast',
          time: '08:00-09:30',
          isLive: false,
          items: [
            { name: 'Poori & Bhaji', description: 'Deep fried bread', tag: null },
            { name: 'Samosa', description: 'Crispy snack', tag: null },
          ],
          calories: 450,
        },
        {
          id: 2,
          title: 'Lunch',
          time: '13:00-14:30',
          isLive: false,
          items: [
            { name: 'Veg Biryani', description: 'Fragrant rice', tag: 'SPECIAL' },
            { name: 'Mirchi ka Salan', description: null, tag: null },
            { name: 'Raita', description: null, tag: null },
          ],
          calories: 720,
        },
        {
          id: 3,
          title: 'Dinner',
          time: '20:00-21:30',
          isLive: false,
          items: [
            { name: 'Dal Makhani', description: 'Creamy lentils', tag: null },
            { name: 'Naan', description: null, tag: null },
            { name: 'Mixed Veg', description: null, tag: null },
          ],
          calories: 650,
        },
      ]
    },
    4: { // Friday
      meals: [
        {
          id: 1,
          title: 'Breakfast',
          time: '08:00-09:30',
          isLive: false,
          items: [
            { name: 'Aloo Paratha', description: 'Stuffed bread', tag: null },
            { name: 'Curd', description: 'Fresh curd', tag: 'HEALTHY' },
          ],
          calories: 400,
        },
        {
          id: 2,
          title: 'Lunch',
          time: '13:00-14:30',
          isLive: false,
          items: [
            { name: 'Rice & Sambhar', description: null, tag: null },
            { name: 'Cabbage Poriyal', description: null, tag: null },
            { name: 'Pickle', description: null, tag: null },
          ],
          calories: 580,
        },
        {
          id: 3,
          title: 'Dinner',
          time: '20:00-21:30',
          isLive: false,
          items: [
            { name: 'Chole Bhature', description: 'Chickpea curry', tag: null },
            { name: 'Lachha Paratha', description: 'Layered bread', tag: null },
            { name: 'Salad', description: null, tag: null },
          ],
          calories: 680,
        },
      ]
    },
    5: { // Saturday
      meals: [
        {
          id: 1,
          title: 'Breakfast',
          time: '08:00-09:30',
          isLive: false,
          items: [
            { name: 'Uttapam', description: 'Rice pancake', tag: 'SPECIAL' },
            { name: 'Chutney', description: 'Coconut chutney', tag: null },
          ],
          calories: 380,
        },
        {
          id: 2,
          title: 'Lunch',
          time: '13:00-14:30',
          isLive: false,
          items: [
            { name: 'Veg Fried Rice', description: null, tag: null },
            { name: 'Tomato Curry', description: null, tag: null },
            { name: 'Papad', description: null, tag: null },
          ],
          calories: 620,
        },
        {
          id: 3,
          title: 'Dinner',
          time: '20:00-21:30',
          isLive: false,
          items: [
            { name: 'Mixed Rice', description: null, tag: null },
            { name: 'Dal Fry', description: null, tag: null },
            { name: 'Sweet', description: 'Weekend special', tag: 'SPECIAL' },
          ],
          calories: 600,
        },
      ]
    },
  };

  // Get current day's menu
  const currentDayMenu = weeklyMenus[selectedDate] || weeklyMenus[2];
  const mealData = currentDayMenu.meals;

  const totalCalories = mealData.reduce((sum, meal) => sum + meal.calories, 0);

  const handleEditMeal = (meal) => {
    setSelectedMeal(meal);
    setEditMealData(meal);
    setEditModalVisible(true);
  };

  const handleSaveMeal = () => {
    // Update the meal in mealData
    const updatedMealData = mealData.map(meal => 
      meal.id === selectedMeal.id ? editMealData : meal
    );
    
    // In a real app, this would save to backend
    Alert.alert('Success', 'Menu updated successfully!');
    setEditModalVisible(false);
    setIsEditMode(false);
  };

  const handleDeleteItem = (itemIndex) => {
    const updatedItems = [...editMealData.items];
    updatedItems.splice(itemIndex, 1);
    setEditMealData({
      ...editMealData,
      items: updatedItems
    });
  };

  const handleAddItem = () => {
    const newItem = {
      name: 'New Food Item',
      description: 'Description',
      tag: null
    };
    setEditMealData({
      ...editMealData,
      items: [...editMealData.items, newItem]
    });
  };

  const FoodItem = ({ item }) => (
    <View style={styles.foodItemCard}>
      <View style={styles.foodItemHeader}>
        <Text style={styles.foodItemName}>{item.name}</Text>
        {item.tag && (
          <View style={[styles.tagContainer, item.tag === 'HEALTHY' ? styles.healthyTag : styles.specialTag]}>
            <Text style={styles.tagText}>{item.tag}</Text>
          </View>
        )}
      </View>
      {item.description && (
        <Text style={styles.foodItemDescription}>{item.description}</Text>
      )}
    </View>
  );

  const MealCard = ({ meal }) => (
    <View style={styles.mealCard}>
      <View style={styles.mealHeader}>
        <Text style={styles.mealTitle}>{meal.title}</Text>
        <View style={styles.mealHeaderRight}>
          {meal.isLive && (
            <View style={styles.liveBadge}>
              <Text style={styles.liveText}>LIVE NOW</Text>
            </View>
          )}
          {isEditMode && (
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => handleEditMeal(meal)}
            >
              <Icon name="edit" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
      
      <Text style={styles.mealTime}>{meal.time}</Text>
      
      <View style={styles.foodItemsContainer}>
        {meal.items.map((item, index) => (
          <FoodItem key={index} item={item} />
        ))}
      </View>
      
      <View style={styles.mealFooter}>
        <View style={styles.caloriesContainer}>
          <Icon name="local-fire-department" size={16} color={COLORS.warning} />
          <Text style={styles.caloriesText}>{meal.calories} kcal</Text>
        </View>
        {meal.title === 'Breakfast' && (
          <TouchableOpacity style={styles.viewIngredientsButton}>
            <Text style={styles.viewIngredientsText}>View Ingredients →</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {meal.hasPreordering && (
        <View style={styles.preorderingContainer}>
          <Icon name="schedule" size={14} color={COLORS.primary} />
          <Text style={styles.preorderingText}>Pre-ordering available</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Food Menu</Text>
          <Text style={styles.hostelInfo}>Hostel Block A • Mess 1</Text>
        </View>
        <View style={styles.headerIcons}>
          {isEditMode && (
            <TouchableOpacity 
              style={styles.cancelEditButton}
              onPress={() => setIsEditMode(false)}
            >
              <Icon name="close" size={24} color={COLORS.danger} />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.notificationIcon}>
            <Icon name="notifications" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.profileIcon}
            onPress={() => setIsEditMode(!isEditMode)}
          >
            <Icon name={isEditMode ? "save" : "edit"} size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Date Selector */}
        <View style={styles.dateSelector}>
          <Text style={styles.monthYear}>October 2023</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {dates.map((date, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dateCard,
                  selectedDate === index && styles.dateCardActive,
                ]}
                onPress={() => setSelectedDate(index)}
              >
                <Text style={[
                  styles.dayText,
                  selectedDate === index && styles.dayTextActive,
                ]}>
                  {date.day}
                </Text>
                <Text style={[
                  styles.dateText,
                  selectedDate === index && styles.dateTextActive,
                ]}>
                  {date.date}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Meal Sections */}
        <View style={styles.mealsContainer}>
          {mealData.map((meal) => (
            <MealCard key={meal.id} meal={meal} />
          ))}
        </View>

        {/* Nutrient Summary */}
        <View style={styles.nutrientSummary}>
          <Text style={styles.nutrientTitle}>Nutrient Summary</Text>
          <Text style={styles.nutrientDescription}>Estimated daily intake based on full menu</Text>
          <View style={styles.caloriesSummary}>
            <Text style={styles.totalCaloriesValue}>{totalCalories.toLocaleString()} CALORIES</Text>
          </View>
        </View>

        {/* Bottom padding for FAB */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab}>
        <Image 
          source={{ uri: 'https://picsum.photos/seed/fab-icon/24/24.jpg' }} 
          style={styles.fabIcon} 
        />
      </TouchableOpacity>

      {/* Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit {editMealData.title}</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Icon name="close" size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalLabel}>Time</Text>
              <TextInput
                style={styles.modalInput}
                value={editMealData.time}
                onChangeText={(text) => setEditMealData({...editMealData, time: text})}
                placeholder="e.g., 08:00-09:30"
              />
              
              <Text style={styles.modalLabel}>Calories</Text>
              <TextInput
                style={styles.modalInput}
                value={editMealData.calories?.toString()}
                onChangeText={(text) => setEditMealData({...editMealData, calories: parseInt(text) || 0})}
                placeholder="Calories"
                keyboardType="numeric"
              />
              
              <Text style={styles.modalLabel}>Food Items</Text>
              {editMealData.items?.map((item, index) => (
                <View key={index} style={styles.editItemContainer}>
                  <TextInput
                    style={[styles.modalInput, { flex: 1 }]}
                    value={item.name}
                    onChangeText={(text) => {
                      const updatedItems = [...editMealData.items];
                      updatedItems[index].name = text;
                      setEditMealData({...editMealData, items: updatedItems});
                    }}
                  />
                  <TouchableOpacity onPress={() => handleDeleteItem(index)}>
                    <Icon name="delete" size={20} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              ))}
              
              <TouchableOpacity style={styles.addButtonItem} onPress={handleAddItem}>
                <Icon name="add" size={20} color={COLORS.primary} />
                <Text style={styles.addButtonText}>Add Food Item</Text>
              </TouchableOpacity>
            </ScrollView>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setEditModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSaveMeal}>
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  hostelInfo: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerIcons: {
    flexDirection: 'row',
  },
  notificationIcon: {
    padding: 8,
    marginRight: 8,
  },
  profileIcon: {
    padding: 8,
  },
  dateSelector: {
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  monthYear: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 10,
    marginHorizontal: 20,
  },
  dateCard: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 60,
    marginHorizontal: 5,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  dateCardActive: {
    backgroundColor: COLORS.primary,
  },
  dayText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  dayTextActive: {
    color: '#FFFFFF',
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  dateTextActive: {
    color: '#FFFFFF',
  },
  mealsContainer: {
    padding: 20,
  },
  mealCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  liveBadge: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  mealTime: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  foodItemsContainer: {
    marginBottom: 12,
  },
  foodItemCard: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  foodItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  foodItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },
  foodItemDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  tagContainer: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  healthyTag: {
    backgroundColor: COLORS.secondary,
  },
  specialTag: {
    backgroundColor: COLORS.warning,
  },
  tagText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  mealFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  caloriesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caloriesText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  viewIngredientsButton: {
    padding: 4,
  },
  viewIngredientsText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  preorderingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
    backgroundColor: COLORS.background,
    borderRadius: 8,
  },
  preorderingText: {
    fontSize: 12,
    color: COLORS.primary,
    marginLeft: 4,
  },
  nutrientSummary: {
    margin: 20,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  nutrientTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 5,
  },
  nutrientDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 15,
  },
  caloriesSummary: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  totalCaloriesValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  fabIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  modalBody: {
    maxHeight: 400,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    marginBottom: 16,
  },
  editItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addButtonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
  },
  addButtonText: {
    fontSize: 14,
    color: COLORS.primary,
    marginLeft: 8,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 16,
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  saveButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 16,
    marginLeft: 8,
  },
  saveButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '600',
  },
  cancelEditButton: {
    padding: 8,
    marginRight: 8,
  },
  editButton: {
    padding: 8,
  },
  mealHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

export default FoodMenu;
