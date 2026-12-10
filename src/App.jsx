import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import { initPortableStorage, userData, appState, boards as boardsStorage, sessions as sessionsStorage, shop as shopStorage, labels as labelsStorage, game as gameStorage } from './utils/storage';
import GamePage from './features/game/GamePage';

// Toolbar icons
import homeIcon from './imgs/icons/home.png';
import statsIcon from './imgs/icons/stats.png';
import shopIcon from './imgs/icons/shop.png';
import settingsIcon from './imgs/icons/settings.png';
import questsIcon from './imgs/icons/quests.svg';

// Timer icons from public folder
import playIcon from './imgs/icons/play.png';
import pauseIcon from './imgs/icons/pause.png';
import stopIcon from './imgs/icons/stop.png';

// Avatar image
import defaultAvatar from './imgs/avatar/avatar.png';

function App() {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [resetCompleted, setResetCompleted] = useState(false);

  // Initialize portable storage on app start
  useEffect(() => {
    initPortableStorage().then(async () => {

      // Prevent loading data multiple times
      if (dataLoaded) {
        return;
      }

      // Load username
      try {
        const savedUsername = await userData.get('username');
        if (savedUsername) {
          setUsername(savedUsername);
      }
      } catch (error) {
        // Failed to load username
      }

      // Load boards and tasks (always try to restore saved data)
      try {
        const fileData = await boardsStorage.getAll();
        let savedBoardData = null;
        if (fileData && fileData.boards !== undefined) {
          const parsed = fileData;
          if (parsed.boards && Array.isArray(parsed.boards)) {
            savedBoardData = { boards: parsed.boards, tasks: [] };
          } else if (parsed.boards && typeof parsed.boards === 'object' && parsed.boards.boards) {
            savedBoardData = parsed.boards;
          }
        }

        if (savedBoardData) {
          // Load boards
          if (savedBoardData.boards && Array.isArray(savedBoardData.boards) && savedBoardData.boards.length > 0) {
            // Ensure all boards have at least one column
            const boardsWithColumns = savedBoardData.boards.map(board => ({
              ...board,
              columns: board.columns && board.columns.length > 0 ? board.columns : [
                { id: `col_todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, title: "To Do" },
                { id: `col_doing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, title: "Doing" },
                { id: `col_done_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, title: "Done" }
              ]
            }));
            setBoards(boardsWithColumns);
          }

          // Load tasks
          if (savedBoardData.tasks && Array.isArray(savedBoardData.tasks)) {
            setTasks(savedBoardData.tasks);
          }
        }
      } catch (error) {
        // Failed to load board data
      }

      setDataLoaded(true);

      // Load projects
      try {
        const savedProjects = await boardsStorage.get('projects');
        if (savedProjects && Array.isArray(savedProjects)) {
          setProjects(savedProjects);
        }
      } catch (error) {
        // Failed to load projects
      }

      // Load user profile data
      try {
        const userProfileData = await userData.get('userProfile');
        if (userProfileData && typeof userProfileData === 'object') {
          if (userProfileData.level !== undefined) setLevel(userProfileData.level);
          if (userProfileData.xp !== undefined) setXp(userProfileData.xp);
          if (userProfileData.coins !== undefined) setCoins(userProfileData.coins);
          if (userProfileData.gems !== undefined) setGems(userProfileData.gems);
          if (userProfileData.avatarImage) setAvatarImage(userProfileData.avatarImage);
        }
      } catch (error) {
        // Failed to load user profile data
      }

      // Load app settings
      try {
        const appSettingsData = await appState.get('appSettings');
        if (appSettingsData && typeof appSettingsData === 'object') {
          if (appSettingsData.currentPage) setCurrentPage(appSettingsData.currentPage);
          if (appSettingsData.activeGoalsTab) setActiveGoalsTab(appSettingsData.activeGoalsTab);
          if (appSettingsData.activeStatsTab) setActiveStatsTab(appSettingsData.activeStatsTab);
          if (appSettingsData.statsDateFilter) setStatsDateFilter(appSettingsData.statsDateFilter);
          if (appSettingsData.statsProjectFilter) setStatsProjectFilter(appSettingsData.statsProjectFilter);
        }
      } catch (error) {
        // Failed to load app settings
      }

      // Load gamification settings
      try {
        const gamificationData = await userData.get('gamificationSettings');
        if (gamificationData && typeof gamificationData === 'object') {
          if (gamificationData.xpPerMinute !== undefined) setXpPerMinute(gamificationData.xpPerMinute);
          if (gamificationData.coinsPerMinute !== undefined) setCoinsPerMinute(gamificationData.coinsPerMinute);
          if (gamificationData.xpTaskCompletion !== undefined) setXpTaskCompletion(gamificationData.xpTaskCompletion);
          if (gamificationData.xpDailyStreak !== undefined) setXpDailyStreak(gamificationData.xpDailyStreak);
          if (gamificationData.xpProjectCompletion !== undefined) setXpProjectCompletion(gamificationData.xpProjectCompletion);
          if (gamificationData.coinTaskCompletion !== undefined) setCoinTaskCompletion(gamificationData.coinTaskCompletion);
          if (gamificationData.coinSessionMilestone !== undefined) setCoinSessionMilestone(gamificationData.coinSessionMilestone);
          if (gamificationData.coinDailyLogin !== undefined) setCoinDailyLogin(gamificationData.coinDailyLogin);
          if (gamificationData.coinWeeklyGoal !== undefined) setCoinWeeklyGoal(gamificationData.coinWeeklyGoal);
          if (gamificationData.coinWeekendMultiplier !== undefined) setCoinWeekendMultiplier(gamificationData.coinWeekendMultiplier);
          if (gamificationData.coinEveningMultiplier !== undefined) setCoinEveningMultiplier(gamificationData.coinEveningMultiplier);
          if (gamificationData.coinLongSessionMultiplier !== undefined) setCoinLongSessionMultiplier(gamificationData.coinLongSessionMultiplier);
        }
      } catch (error) {
        // Failed to load gamification settings
      }

      // Load goal settings
      try {
        const goalData = await userData.get('goalSettings');
        if (goalData && typeof goalData === 'object') {
          if (goalData.dailyGoalsEnabled !== undefined) setDailyGoalsEnabled(goalData.dailyGoalsEnabled);
          if (goalData.weeklyGoalsEnabled !== undefined) setWeeklyGoalsEnabled(goalData.weeklyGoalsEnabled);
          if (goalData.dailyGoal !== undefined) setDailyGoal(goalData.dailyGoal);
          if (goalData.dailyGoalType) setDailyGoalType(goalData.dailyGoalType);
          if (goalData.dailyGoalTimeUnit) setDailyGoalTimeUnit(goalData.dailyGoalTimeUnit);
          if (goalData.weeklyGoal !== undefined) setWeeklyGoal(goalData.weeklyGoal);
          if (goalData.weeklyGoalType) setWeeklyGoalType(goalData.weeklyGoalType);
        }
      } catch (error) {
        // Failed to load goal settings
      }

      // Load shop settings
      try {
        const shopSettingsData = await userData.get('shopSettings');
        if (shopSettingsData && typeof shopSettingsData === 'object') {
          if (shopSettingsData.shopDiscountTier1 !== undefined) setShopDiscountTier1(shopSettingsData.shopDiscountTier1);
          if (shopSettingsData.shopDiscountTier1Percent !== undefined) setShopDiscountTier1Percent(shopSettingsData.shopDiscountTier1Percent);
          if (shopSettingsData.shopDiscountTier2 !== undefined) setShopDiscountTier2(shopSettingsData.shopDiscountTier2);
          if (shopSettingsData.shopDiscountTier2Percent !== undefined) setShopDiscountTier2Percent(shopSettingsData.shopDiscountTier2Percent);
          if (shopSettingsData.shopDiscountTier3 !== undefined) setShopDiscountTier3(shopSettingsData.shopDiscountTier3);
          if (shopSettingsData.shopDiscountTier3Percent !== undefined) setShopDiscountTier3Percent(shopSettingsData.shopDiscountTier3Percent);
          if (shopSettingsData.gemsPerCoinExchange !== undefined) setGemsPerCoinExchange(shopSettingsData.gemsPerCoinExchange);
        }
      } catch (error) {
        // Failed to load shop settings
      }

      // Load sessions data
      try {
        const sessionsData = await sessionsStorage.get('sessionsData');
        if (sessionsData && typeof sessionsData === 'object') {
          if (sessionsData.sessions && Array.isArray(sessionsData.sessions)) setSessions(sessionsData.sessions);
          if (sessionsData.totalXpEarned !== undefined) setTotalXpEarned(sessionsData.totalXpEarned);
          if (sessionsData.totalCoinsEarned !== undefined) setTotalCoinsEarned(sessionsData.totalCoinsEarned);
        }
      } catch (error) {
        // Failed to load sessions data
      }

      // Load available labels
      try {
        const savedLabels = await labelsStorage.getAll();
        if (savedLabels && Array.isArray(savedLabels)) {
          setAvailableLabels(savedLabels);
        } else if (savedLabels && typeof savedLabels === 'object') {
          // Handle case where labels are stored as an object
          const labelsArray = Object.values(savedLabels);
          setAvailableLabels(labelsArray);
        }
      } catch (error) {
        // Failed to load labels
      }

      // Load shop items
      try {
        const shopItemsData = await shopStorage.get('shopItemsData');
        if (shopItemsData && typeof shopItemsData === 'object') {
          if (shopItemsData.shopItems && Array.isArray(shopItemsData.shopItems)) setShopItems(shopItemsData.shopItems);
        }
      } catch (error) {
        // Failed to load shop items
      }
    }).catch(error => {
      // Storage initialization failed
    });
  }, []);

  // Page navigation
  const [currentPage, setCurrentPage] = useState('kanban'); // 'kanban', 'stats', 'shop', 'settings'

  // Basic user data
  const [username, setUsername] = useState('User');
  const [editingUsername, setEditingUsername] = useState(false);

  // Save username when it changes
  useEffect(() => {
    if (username !== 'User') { // Don't save the default value
      userData.set('username', username).catch(() => {
        // Failed to save username
      });
    }
  }, [username]);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [gems, setGems] = useState(0);

  // Avatar
  const [avatarImage, setAvatarImage] = useState(defaultAvatar);

  // Gamification settings
  const [xpPerMinute, setXpPerMinute] = useState(1);
  const [coinsPerMinute, setCoinsPerMinute] = useState(2);
  // Goals settings
  const [dailyGoalsEnabled, setDailyGoalsEnabled] = useState(true);
  const [weeklyGoalsEnabled, setWeeklyGoalsEnabled] = useState(true);
  const [dailyGoal, setDailyGoal] = useState(5);
  const [dailyGoalType, setDailyGoalType] = useState('xp');
  const [dailyGoalTimeUnit, setDailyGoalTimeUnit] = useState('mins');
  const [weeklyGoal, setWeeklyGoal] = useState(10);
  const [weeklyGoalType, setWeeklyGoalType] = useState('xp');

  // XP Multipliers and Bonuses
  const [xpTaskCompletion, setXpTaskCompletion] = useState(1.5);
  const [xpDailyStreak, setXpDailyStreak] = useState(1.2);
  const [xpProjectCompletion, setXpProjectCompletion] = useState(2.0);

  // XP Achievement Thresholds
  const [xpFocusMasterThreshold, setXpFocusMasterThreshold] = useState(500);
  const [xpProductivityChampionThreshold, setXpProductivityChampionThreshold] = useState(1000);
  const [xpConsistencyKingStreak, setXpConsistencyKingStreak] = useState(7);

  // Coin Bonuses
  const [coinTaskCompletion, setCoinTaskCompletion] = useState(5);
  const [coinSessionMilestone, setCoinSessionMilestone] = useState(10);
  const [coinDailyLogin, setCoinDailyLogin] = useState(2);
  const [coinWeeklyGoal, setCoinWeeklyGoal] = useState(50);

  // Coin Multipliers
  const [coinWeekendMultiplier, setCoinWeekendMultiplier] = useState(1.5);
  const [coinEveningMultiplier, setCoinEveningMultiplier] = useState(1.3);
  const [coinLongSessionMultiplier, setCoinLongSessionMultiplier] = useState(1.2);

  // Shop Discounts
  const [shopDiscountTier1, setShopDiscountTier1] = useState(500);
  const [shopDiscountTier1Percent, setShopDiscountTier1Percent] = useState(10);
  const [shopDiscountTier2, setShopDiscountTier2] = useState(1000);
  const [shopDiscountTier2Percent, setShopDiscountTier2Percent] = useState(20);
  const [shopDiscountTier3, setShopDiscountTier3] = useState(2000);
  const [shopDiscountTier3Percent, setShopDiscountTier3Percent] = useState(30);

  // Session summary modal
  const [showSessionSummary, setShowSessionSummary] = useState(false);
  const [lastSessionData, setLastSessionData] = useState(null);

  // Avatar upload functionality
  const fileInputRef = useRef(null);

  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarImage(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Kanban boards management
  const [boards, setBoards] = useState(() => {
    // Fallback to default board (will be overridden by async loading)
    const defaultBoard = {
      id: 'default',
      title: 'Your Tasks',
      columns: [
        { id: "col_todo", title: "To Do" },
        { id: "col_doing", title: "Doing" },
        { id: "col_done", title: "Done" },
      ]
    };
    return [defaultBoard];
  });
  const [currentBoardId, setCurrentBoardId] = useState('default');

  // Board drag and drop state
  const [draggedBoardId, setDraggedBoardId] = useState(null);
  const [dragOverBoardId, setDragOverBoardId] = useState(null);

  // Board context menu state
  const [contextMenuBoard, setContextMenuBoard] = useState(null);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });

  // Kanban board state
  const currentBoard = boards.find(board => board.id === currentBoardId);
  const [columns, setColumns] = useState(currentBoard?.columns || [
    { id: "col_todo", title: "To Do" },
    { id: "col_doing", title: "Doing" },
    { id: "col_done", title: "Done" },
  ]);
  const [tasks, setTasks] = useState([]);

  // Task management
  const [newTaskText, setNewTaskText] = useState({}); // columnId -> input text
  const [showAddTaskInput, setShowAddTaskInput] = useState({}); // columnId -> boolean (whether input is visible)
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTaskText, setEditingTaskText] = useState('');
  const [draggedTask, setDraggedTask] = useState(null);
  const [draggedOverColumn, setDraggedOverColumn] = useState(null);
  const [activeGoalsTab, setActiveGoalsTab] = useState('daily'); // 'daily' or 'weekly'

  // Column management
  const [draggedColumn, setDraggedColumn] = useState(null);
  const [draggedOverColumnIndex, setDraggedOverColumnIndex] = useState(null);
  const [editingColumnId, setEditingColumnId] = useState(null);
  const [editingColumnText, setEditingColumnText] = useState('');

  // Context menu
  const [contextMenu, setContextMenu] = useState(null);
  const [contextMenuTask, setContextMenuTask] = useState(null);

  // Color picker and label modal
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLabelModal, setShowLabelModal] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#3b82f6');
  const [labelText, setLabelText] = useState('');

  // Global labels storage
  const [availableLabels, setAvailableLabels] = useState([]);

  // Column context menu
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [columnMenuPosition, setColumnMenuPosition] = useState({ x: 0, y: 0 });
  const [selectedColumnId, setSelectedColumnId] = useState(null);

  // Unified creation modal
  const [showCreationModal, setShowCreationModal] = useState(false);
  const [creationModalTab, setCreationModalTab] = useState('board'); // 'board', 'project', 'column'
  const [creationInput, setCreationInput] = useState('');

  // Board rename modal
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [renameInput, setRenameInput] = useState('');
  const [boardToRename, setBoardToRename] = useState(null);

  // Projects
  const [projects, setProjects] = useState([]);
  const [sessionProjectId, setSessionProjectId] = useState('');
  const [sessionDescription, setSessionDescription] = useState('');

  // Timer and session functionality
  const [timerElapsedTime, setTimerElapsedTime] = useState(0);
  const [timerIsRunning, setTimerIsRunning] = useState(false);
  const [timerAnimationId, setTimerAnimationId] = useState(null);
  const timerRunningRef = useRef(false);

  // Session tracking
  const [sessions, setSessions] = useState([]);
  const [currentSessionStart, setCurrentSessionStart] = useState(null);
  const [totalXpEarned, setTotalXpEarned] = useState(0);
  const [totalCoinsEarned, setTotalCoinsEarned] = useState(0);

  // Live earnings during active session
  const [liveXpEarned, setLiveXpEarned] = useState(0);
  const [liveCoinsEarned, setLiveCoinsEarned] = useState(0);

  // Save boards and tasks when they change (only after data is loaded)
  useEffect(() => {
    // Don't save if data hasn't been loaded yet
    if (!dataLoaded) {
      return;
    }

    // Always save if we have boards or tasks
    const hasBoards = boards && boards.length > 0;
    const hasTasks = tasks && tasks.length > 0;

    if (!hasBoards && !hasTasks) {
      return;
    }

    // Save both boards and tasks
    const boardData = {
      boards: boards || [],
      tasks: tasks || []
    };

    boardsStorage.set('boards', boardData).catch(() => {
      // Failed to save board data
    });
  }, [boards, tasks, dataLoaded]);

  // Save projects when they change
  useEffect(() => {
    if (projects && projects.length > 0) {
      boardsStorage.set('projects', projects).catch(() => {
        // Failed to save projects
      });
    }
  }, [projects]);

  // Save available labels when they change
  useEffect(() => {
    if (!dataLoaded || !availableLabels) return;

    labelsStorage.setAll(availableLabels).catch(() => {
      // Failed to save labels
    });
  }, [availableLabels, dataLoaded]);

  // Save user profile data when it changes
  useEffect(() => {
    if (!dataLoaded) return;

    const userProfileData = {
      level,
      xp,
      coins,
      gems,
      avatarImage
    };

    userData.set('userProfile', userProfileData).catch(() => {
      // Failed to save user profile
    });
  }, [level, xp, coins, gems, avatarImage, dataLoaded]);


  // Save gamification settings when they change
  useEffect(() => {
    if (!dataLoaded) return;

    const gamificationData = {
      xpPerMinute,
      coinsPerMinute,
      xpTaskCompletion,
      xpDailyStreak,
      xpProjectCompletion,
      xpFocusMasterThreshold,
      xpProductivityChampionThreshold,
      xpConsistencyKingStreak,
      coinTaskCompletion,
      coinSessionMilestone,
      coinDailyLogin,
      coinWeeklyGoal,
      coinWeekendMultiplier,
      coinEveningMultiplier,
      coinLongSessionMultiplier
    };

    userData.set('gamificationSettings', gamificationData).catch(() => {
      // Failed to save gamification settings
    });
  }, [xpPerMinute, coinsPerMinute, xpTaskCompletion, xpDailyStreak, xpProjectCompletion, xpFocusMasterThreshold, xpProductivityChampionThreshold, xpConsistencyKingStreak, coinTaskCompletion, coinSessionMilestone, coinDailyLogin, coinWeeklyGoal, coinWeekendMultiplier, coinEveningMultiplier, coinLongSessionMultiplier, dataLoaded]);

  // Save goal settings when they change
  useEffect(() => {
    if (!dataLoaded) return;

    const goalData = {
      dailyGoalsEnabled,
      weeklyGoalsEnabled,
      dailyGoal,
      dailyGoalType,
      dailyGoalTimeUnit,
      weeklyGoal,
      weeklyGoalType
    };

    userData.set('goalSettings', goalData).catch(() => {
      // Failed to save goal settings
    });
  }, [dailyGoalsEnabled, weeklyGoalsEnabled, dailyGoal, dailyGoalType, dailyGoalTimeUnit, weeklyGoal, weeklyGoalType, dataLoaded]);


  // Save sessions data when it changes
  useEffect(() => {
    if (!dataLoaded) return;

    const sessionsData = {
      sessions,
      totalXpEarned,
      totalCoinsEarned
    };

    sessionsStorage.set('sessionsData', sessionsData).catch(() => {
      // Failed to save sessions data
    });
  }, [sessions, totalXpEarned, totalCoinsEarned, dataLoaded]);

  // Handle reset completion to ensure inputs work
  useEffect(() => {
    if (resetCompleted) {
      // Small delay to ensure DOM updates are complete
      setTimeout(() => {
        // Force any focused elements to blur and refocus
        if (document.activeElement && document.activeElement.tagName === 'INPUT') {
          const element = document.activeElement;
          element.blur();
          setTimeout(() => element.focus(), 10);
        }
        setResetCompleted(false);
      }, 100);
    }
  }, [resetCompleted]);

  // Session task movements tracking
  const [sessionTaskMovements, setSessionTaskMovements] = useState([]);

  // Shop system
  const [shopItems, setShopItems] = useState([]);

  // Save shop items when they change
  useEffect(() => {
    if (!dataLoaded) return;

    const shopItemsData = {
      shopItems
    };

    shopStorage.set('shopItemsData', shopItemsData).catch(() => {
      // Failed to save shop items
    });
  }, [shopItems, dataLoaded]);

  // Gem exchange settings
  const [gemsPerCoinExchange, setGemsPerCoinExchange] = useState(10);
  const [showGemPurchaseModal, setShowGemPurchaseModal] = useState(false);
  const [gemPurchaseAmount, setGemPurchaseAmount] = useState(1);
  const [showInsufficientFunds, setShowInsufficientFunds] = useState(false);

  // Save shop settings when they change
  useEffect(() => {
    if (!dataLoaded) return;

    const shopData = {
      shopDiscountTier1,
      shopDiscountTier1Percent,
      shopDiscountTier2,
      shopDiscountTier2Percent,
      shopDiscountTier3,
      shopDiscountTier3Percent,
      gemsPerCoinExchange
    };

    userData.set('shopSettings', shopData).catch(() => {
      // Failed to save shop settings
    });
  }, [shopDiscountTier1, shopDiscountTier1Percent, shopDiscountTier2, shopDiscountTier2Percent, shopDiscountTier3, shopDiscountTier3Percent, gemsPerCoinExchange, dataLoaded]);

  // Shop modal states
  const [showAddShopItemModal, setShowAddShopItemModal] = useState(false);
  const [shopItemModalTab, setShopItemModalTab] = useState('normal');
  const [editingShopItem, setEditingShopItem] = useState(null);
  const [newShopItemName, setNewShopItemName] = useState('');
  const [newShopItemDescription, setNewShopItemDescription] = useState('');
  const [newShopItemPrice, setNewShopItemPrice] = useState('');
  const [newShopItemCurrency, setNewShopItemCurrency] = useState('coins');
  const [newShopItemIcon, setNewShopItemIcon] = useState('🎁');
  const [lootBoxName, setLootBoxName] = useState('');
  const [lootBoxDescription, setLootBoxDescription] = useState('');
  const [lootBoxPrice, setLootBoxPrice] = useState('');
  const [lootBoxCurrency, setLootBoxCurrency] = useState('coins');
  const [lootBoxItems, setLootBoxItems] = useState([
    { id: 1, name: '', weight: 1, icon: '🎁' }
  ]);
  const [shopFeedback, setShopFeedback] = useState(null);

  // Stats filtering and analytics
  const [activeStatsTab, setActiveStatsTab] = useState('overview');
  const [statsDateFilter, setStatsDateFilter] = useState('7d'); // '7d', '30d', '90d', 'custom', 'all'
  const [statsProjectFilter, setStatsProjectFilter] = useState('all');
  const [customDateRange, setCustomDateRange] = useState({ start: null, end: null });

  // Streak system
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [lastActivityDate, setLastActivityDate] = useState(null);
  const [weeklyStreak, setWeeklyStreak] = useState(0);
  const [taskCompletionStreak, setTaskCompletionStreak] = useState(0);
  const [activeDaysPeriod, setActiveDaysPeriod] = useState(7); // 7, 15, or 30 days
  const [freezes, setFreezes] = useState(0); // Number of freezes available (max 5)
  const [totalActiveDays, setTotalActiveDays] = useState(0); // Track total active days for freeze calculation

  // Save app settings when they change
  useEffect(() => {
    if (!dataLoaded) return;

    const appSettingsData = {
      currentPage,
      activeGoalsTab,
      activeStatsTab,
      statsDateFilter,
      statsProjectFilter
    };

    appState.set('appSettings', appSettingsData).catch(() => {
      // Failed to save app settings
    });
  }, [currentPage, activeGoalsTab, activeStatsTab, statsDateFilter, statsProjectFilter, dataLoaded]);

  // Clear stats filters
  const clearStatsFilters = () => {
    setStatsDateFilter('7d');
    setStatsProjectFilter('all');
    setCustomDateRange({ start: null, end: null });
  };

  // Streak system functions
  const updateStreaks = () => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    // Count today's activity
    const todaySessions = sessions.filter(session => {
      const sessionDate = new Date(session.startTime).toDateString();
      return sessionDate === today;
    });

    const hasTaskActivity = tasks.some(task =>
      new Date(task.createdAt).toDateString() === today
    );

    const isActiveToday = todaySessions.length > 0 || hasTaskActivity;

    // Update daily streak with freeze protection
    let streakBroken = false;
    if (lastActivityDate === yesterday || lastActivityDate === null) {
      // Continued streak or first day
      const newStreak = lastActivityDate === yesterday ? currentStreak + 1 : 1;
      setCurrentStreak(newStreak);
      setLongestStreak(Math.max(longestStreak, newStreak));

      // Award freezes every 5 active days
      if (isActiveToday) {
        const newTotalActiveDays = totalActiveDays + 1;
        setTotalActiveDays(newTotalActiveDays);

        // Award 2 freezes every 5 active days
        if (newTotalActiveDays % 5 === 0) {
          setFreezes(prev => Math.min(prev + 2, 5)); // Max 5 freezes
        }
      }
    } else if (lastActivityDate !== today) {
      // Potential streak break - check if we can use a freeze
      if (freezes > 0 && currentStreak >= 3) { // Only use freeze if streak is 3+ days
        // Use a freeze to maintain the streak
        setFreezes(prev => prev - 1);
        setCurrentStreak(currentStreak); // Keep the streak going
        streakBroken = false;
      } else {
        // Streak broken
        setCurrentStreak(1);
        streakBroken = true;
      }

      // Still count as active day if user was active today (even if streak was saved by freeze)
      if (isActiveToday && !streakBroken) {
        const newTotalActiveDays = totalActiveDays + 1;
        setTotalActiveDays(newTotalActiveDays);

        // Award freezes every 5 active days
        if (newTotalActiveDays % 5 === 0) {
          setFreezes(prev => Math.min(prev + 2, 5)); // Max 5 freezes
        }
      }
    }

    // Update weekly streak (check if we have activity this week)
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const weekSessions = sessions.filter(session => {
      const sessionDate = new Date(session.startTime);
      return sessionDate >= startOfWeek;
    });

    setWeeklyStreak(weekSessions.length > 0 ? 1 : 0);

    // Update task completion streak (consecutive days with completed tasks)
    const hasCompletedTasks = todaySessions.some(session =>
      tasks.some(task => task.columnId === 'col_done' && new Date(task.createdAt).toDateString() === today)
    );

    if (hasCompletedTasks) {
      setTaskCompletionStreak(prev => prev + 1);
    } else {
      setTaskCompletionStreak(0);
    }

    setLastActivityDate(today);
  };

  // Load streak data
  useEffect(() => {
    const loadStreakData = async () => {
      try {
        const streakData = await appState.get('streakData');
        if (streakData && typeof streakData === 'object') {
          if (streakData.currentStreak !== undefined) setCurrentStreak(streakData.currentStreak);
          if (streakData.longestStreak !== undefined) setLongestStreak(streakData.longestStreak);
          if (streakData.lastActivityDate) setLastActivityDate(streakData.lastActivityDate);
          if (streakData.weeklyStreak !== undefined) setWeeklyStreak(streakData.weeklyStreak);
          if (streakData.taskCompletionStreak !== undefined) setTaskCompletionStreak(streakData.taskCompletionStreak);
          if (streakData.freezes !== undefined) setFreezes(streakData.freezes);
          if (streakData.totalActiveDays !== undefined) setTotalActiveDays(streakData.totalActiveDays);
        }
      } catch (error) {
        // Failed to load streak data
      }
    };

    loadStreakData();
  }, []);

  // Save streak data when it changes
  useEffect(() => {
    if (!dataLoaded) return;

    const streakData = {
      currentStreak,
      longestStreak,
      lastActivityDate,
      weeklyStreak,
      taskCompletionStreak,
      freezes,
      totalActiveDays
    };

    appState.set('streakData', streakData).catch(() => {
      // Failed to save streak data
    });
  }, [currentStreak, longestStreak, lastActivityDate, weeklyStreak, taskCompletionStreak, dataLoaded]);

  // Update streaks when app is used (on sessions or task completion)
  useEffect(() => {
    updateStreaks();
  }, [sessions.length, tasks.length]);

  // Calculate active days for the selected period
  const getActiveDaysData = () => {
    const days = [];
    const today = new Date();

    for (let i = activeDaysPeriod - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toDateString();

      // Check if there was any activity on this date
      const hasSession = sessions.some(session =>
        new Date(session.startTime).toDateString() === dateString
      );

      const hasTaskActivity = tasks.some(task =>
        new Date(task.createdAt).toDateString() === dateString
      );

      const isActive = hasSession || hasTaskActivity;

      days.push({
        date,
        dateString,
        isActive,
        dayName: date.toLocaleDateString('en', { weekday: 'short' }),
        dayNumber: date.getDate(),
        isToday: date.toDateString() === today.toDateString()
      });
    }

    return days;
  };

  // Reset all app data to clean state
  const resetAllData = async () => {
    if (window.confirm('This will permanently delete ALL your data including:\n\n• All boards and tasks\n• All projects\n• All sessions and statistics\n• All settings and preferences\n• Your avatar\n\nThis action cannot be undone. Are you sure you want to continue?')) {

      // Clear all persistent storage
      try {
        await Promise.allSettled([
          userData.clear(),
          appState.clear(),
          boardsStorage.clear(),
          sessionsStorage.clear(),
          shopStorage.clear(),
          gameStorage.clear()
        ]);
      } catch (error) {
        // Error clearing storage
      }

      // Reset all state to initial values
      setUsername('User');
      setLevel(1);
      setXp(0);
      setCoins(0);
      setGems(0);
      setAvatarImage(defaultAvatar);
      setBoards([{
        id: 'default',
        title: 'Your Tasks',
        columns: [
          { id: "col_todo", title: "To Do" },
          { id: "col_doing", title: "Doing" },
          { id: "col_done", title: "Done" },
        ]
      }]);
      setCurrentBoardId('default');
      setColumns([
        { id: "col_todo", title: "To Do" },
        { id: "col_doing", title: "Doing" },
        { id: "col_done", title: "Done" },
      ]);
      setTasks([]);
      setProjects([]);
      setSessionProjectId('');
      setSessionDescription('');
      setSessions([]);
      setCurrentSessionStart(null);
      setTotalXpEarned(0);
      setTotalCoinsEarned(0);
      setShopItems([]);
      setActiveStatsTab('overview');
      setStatsDateFilter('7d');
      setStatsProjectFilter('all');
      setCustomDateRange({ start: null, end: null });
      setXpPerMinute(1);
      setCoinsPerMinute(2);
      setDailyGoalsEnabled(true);
      setWeeklyGoalsEnabled(true);
      setDailyGoal(5);
      setDailyGoalType('xp');
      setDailyGoalTimeUnit('mins');
      setWeeklyGoal(10);
      setWeeklyGoalType('xp');
      setXpTaskCompletion(1.5);
      setXpDailyStreak(1.2);
      setXpProjectCompletion(2.0);
      setXpFocusMasterThreshold(500);
      setXpProductivityChampionThreshold(1000);
      setXpConsistencyKingStreak(7);
      setCoinTaskCompletion(5);
      setCoinSessionMilestone(10);
      setCoinDailyLogin(2);
      setCoinWeeklyGoal(50);
      setCoinWeekendMultiplier(1.5);
      setCoinEveningMultiplier(1.3);
      setCoinLongSessionMultiplier(1.2);
      setShopDiscountTier1(500);
      setShopDiscountTier1Percent(10);
      setShopDiscountTier2(1000);
      setShopDiscountTier2Percent(20);
      setShopDiscountTier3(2000);
      setShopDiscountTier3Percent(30);
      setGemsPerCoinExchange(10);

      // Close any open modals
      setShowCreationModal(false);
      setShowColorPicker(false);
      setShowLabelModal(false);
      setContextMenu(null);
      setShowColumnMenu(false);
      setShowSessionSummary(false);
      setLastSessionData(null);
      setShowGemPurchaseModal(false);
      setGemPurchaseAmount(1);
      setShowInsufficientFunds(false);
      setShowAddShopItemModal(false);
      setShopItemModalTab('normal');
      setNewShopItemName('');
      setNewShopItemDescription('');
      setNewShopItemPrice('');
      setNewShopItemCurrency('coins');
      setNewShopItemIcon('🎁');
      setLootBoxName('');
      setLootBoxDescription('');
      setLootBoxPrice('');
      setLootBoxCurrency('coins');
      setLootBoxItems([
        {
          name: '',
          description: '',
          weight: 0,
          reward: { type: 'xp', amount: 0 }
        }
      ]);
      setNewTaskText({});
      setShopFeedback(null);

      // Mark reset as completed to trigger input focus fix
      setResetCompleted(true);

      // Give React time to complete all state updates before showing alert
      setTimeout(() => {
      alert('✅ All data has been reset to clean state.');
      }, 200);
    }
  };

  // XP progress calculation
  const getXpProgress = () => {
    const currentTotalXp = xp + (timerIsRunning ? liveXpEarned : 0);
    const nextLevelTotalXp = getTotalXpForLevel(level + 1); // Total XP needed for next level
    const percentage = Math.min(100, Math.max(0, (currentTotalXp / nextLevelTotalXp) * 100));

    return {
      percentage: percentage,
      currentXp: currentTotalXp,
      nextLevelXp: nextLevelTotalXp
    };
  };

  // Format goal progress for display
  const formatGoalProgress = (progress) => {
    if (progress.type === 'time') {
      const formatNumber = (num) => {
        if (progress.timeUnit === 'hours') {
          return num.toFixed(1); // Show 1 decimal for hours
        } else {
          return Math.round(num); // Round minutes to whole number
        }
      };
      return `${formatNumber(progress.current)}/${progress.target}`;
    }
    return `${Math.round(progress.current)}/${progress.target}`;
  };

  // Calculate daily goal progress
  const getDailyProgress = () => {
    // Get today's start date (midnight)
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    // Filter sessions for today
    const todaySessions = sessions.filter(session => {
      const sessionDate = new Date(session.date);
      return sessionDate >= todayStart;
    });

    // Calculate progress based on goal type
    let currentProgress = 0;
    if (dailyGoalType === 'xp') {
      currentProgress = todaySessions.reduce((total, session) => total + session.xpEarned, 0);
    } else if (dailyGoalType === 'coins') {
      currentProgress = todaySessions.reduce((total, session) => total + session.coinsEarned, 0);
    } else if (dailyGoalType === 'time') {
      // Calculate total time in the selected unit (mins or hours)
      const totalSeconds = todaySessions.reduce((total, session) => total + session.durationSec, 0);
      if (dailyGoalTimeUnit === 'hours') {
        currentProgress = totalSeconds / 3600; // Convert to hours
      } else {
        currentProgress = totalSeconds / 60; // Convert to minutes
      }
    }

    return {
      current: currentProgress,
      target: dailyGoal,
      type: dailyGoalType,
      timeUnit: dailyGoalType === 'time' ? dailyGoalTimeUnit : null,
      percentage: Math.min(100, (currentProgress / dailyGoal) * 100)
    };
  };

  // Calculate weekly goal progress
  const getWeeklyProgress = () => {
    // Get current week's start date (Monday)
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Start of week (Monday)
    startOfWeek.setHours(0, 0, 0, 0);

    // Filter sessions for current week
    const weekSessions = sessions.filter(session => {
      const sessionDate = new Date(session.date);
      return sessionDate >= startOfWeek;
    });

    // Calculate total XP or coins earned this week
    let currentProgress = 0;
    if (weeklyGoalType === 'xp') {
      currentProgress = weekSessions.reduce((total, session) => total + session.xpEarned, 0);
    } else if (weeklyGoalType === 'coins') {
      currentProgress = weekSessions.reduce((total, session) => total + session.coinsEarned, 0);
    }

    return {
      current: currentProgress,
      target: weeklyGoal,
      type: weeklyGoalType,
      percentage: Math.min(100, (currentProgress / weeklyGoal) * 100)
    };
  };

  // Scroll to weekly goals settings
  const scrollToWeeklyGoals = () => {
    setCurrentPage('settings');
    // Use setTimeout to allow page change before scrolling
    setTimeout(() => {
      const weeklyGoalsSection = document.querySelector('.settings-section h2');
      if (weeklyGoalsSection && weeklyGoalsSection.textContent.includes('Weekly Goals')) {
        weeklyGoalsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Add a temporary highlight effect
        const section = weeklyGoalsSection.closest('.settings-section');
        if (section) {
          section.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.5)';
          setTimeout(() => {
            section.style.boxShadow = '';
          }, 2000);
        }
      }
    }, 100);
  };

  // Update columns when current board changes
  useEffect(() => {
    if (currentBoard) {
      // Use the board's columns as-is (clean boards stay clean)
      setColumns(currentBoard.columns || []);
    }
  }, [currentBoardId, boards]);


  // Restart timer if it was running when app closed
  useEffect(() => {
    if (timerIsRunning) {
      startTimer();
    }
  }, [timerIsRunning]); // This will run when timerIsRunning is set during load

  // Task management functions
  const addTask = (columnId) => {
    const taskText = newTaskText[columnId] || '';
    if (!taskText.trim()) return;

    const column = columns.find(c => c.id === columnId);

    // Track task addition if in a session
    if (timerIsRunning || currentSessionStart) {
      setSessionTaskMovements(prev => [...prev, {
        type: 'added',
        taskId: Date.now(),
        taskText: taskText.trim(),
        toColumn: column ? column.title : columnId,
        timestamp: new Date().toISOString()
      }]);
    }

    const newTask = {
      id: Date.now(),
      text: taskText.trim(),
      columnId,
      createdAt: new Date().toISOString(),
      labels: [],
      order: tasks.filter(t => t.columnId === columnId).length
    };

    setTasks(prev => [...prev, newTask]);
    // Clear the input for this specific column and hide it
    setNewTaskText(prev => ({ ...prev, [columnId]: '' }));
    setShowAddTaskInput(prev => ({ ...prev, [columnId]: false }));
  };

  const toggleAddTaskInput = (columnId) => {
    setShowAddTaskInput(prev => ({ ...prev, [columnId]: !prev[columnId] }));
  };

  const updateTask = (taskId, newText) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, text: newText } : task
    ));
  };

  const deleteTask = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task && window.confirm(`Delete task "${task.text}"? This action cannot be undone.`)) {
      setTasks(prev => prev.filter(task => task.id !== taskId));
    }
  };

  const moveTask = (taskId, newColumnId) => {
    // Track task movement if in a session
    if (timerIsRunning || currentSessionStart) {
      const task = tasks.find(t => t.id === taskId);
      if (task && task.columnId !== newColumnId) {
        const oldColumn = columns.find(c => c.id === task.columnId);
        const newColumn = columns.find(c => c.id === newColumnId);

        setSessionTaskMovements(prev => [...prev, {
          type: 'moved',
          taskId: taskId,
          taskText: task.text,
          fromColumn: oldColumn ? oldColumn.title : task.columnId,
          toColumn: newColumn ? newColumn.title : newColumnId,
          timestamp: new Date().toISOString()
        }]);
      }
    }

    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, columnId: newColumnId } : task
    ));
  };

  const updateColumnTitle = (columnId, newTitle) => {
    setColumns(prev => prev.map(column =>
      column.id === columnId ? { ...column, title: newTitle } : column
    ));
    // Also update the board in boards array
    setBoards(prev => prev.map(board =>
      board.id === currentBoardId
        ? {
            ...board,
            columns: board.columns.map(column =>
              column.id === columnId ? { ...column, title: newTitle } : column
            )
          }
        : board
    ));
  };

  // Drag and drop functions
  const handleDragStart = (e, task) => {
    e.stopPropagation(); // Prevent event bubbling to column drag handlers
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    setDraggedOverColumn(columnId);
  };

  const handleDragLeave = () => {
    setDraggedOverColumn(null);
  };

  const handleDrop = (e, targetColumnId) => {
    e.preventDefault();

    if (draggedTask && draggedTask.columnId !== targetColumnId) {
      moveTask(draggedTask.id, targetColumnId);
    }

    setDraggedTask(null);
    setDraggedOverColumn(null);
  };

  // Board drag and drop functions
  const handleBoardDragStart = (e, boardId) => {
    setDraggedBoardId(boardId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleBoardDragOver = (e, boardId) => {
    e.preventDefault();
    if (draggedBoardId && draggedBoardId !== boardId) {
      setDragOverBoardId(boardId);
    }
  };

  const handleBoardDragLeave = () => {
    setDragOverBoardId(null);
  };

  const handleBoardDrop = (e, targetBoardId) => {
    e.preventDefault();

    if (draggedBoardId && draggedBoardId !== targetBoardId) {
      const draggedIndex = boards.findIndex(board => board.id === draggedBoardId);
      const targetIndex = boards.findIndex(board => board.id === targetBoardId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newBoards = [...boards];
        const [draggedBoard] = newBoards.splice(draggedIndex, 1);
        newBoards.splice(targetIndex, 0, draggedBoard);
        setBoards(newBoards);
      }
    }

    setDraggedBoardId(null);
    setDragOverBoardId(null);
  };

  const handleBoardDragEnd = () => {
    setDraggedBoardId(null);
    setDragOverBoardId(null);
  };

  // Board context menu functions
  const duplicateBoard = (board) => {
    // Create new column IDs and map old to new
    const columnIdMap = {};
    const newColumns = board.columns.map(col => {
      const newColId = `col_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      columnIdMap[col.id] = newColId;
      return {
        ...col,
        id: newColId
      };
    });

    const newBoard = {
      id: `board_${Date.now()}`,
      title: `${board.title} Copy`,
      columns: newColumns
    };

    // Duplicate tasks that belong to the original board's columns
    const tasksToDuplicate = tasks.filter(task => board.columns.some(col => col.id === task.columnId));
    const newTasks = tasksToDuplicate.map(task => ({
      ...task,
      id: Date.now() + Math.random(), // Generate new ID
      columnId: columnIdMap[task.columnId], // Update to new column ID
      createdAt: new Date().toISOString() // Reset creation time
    }));

    setBoards(prev => [...prev, newBoard]);
    setTasks(prev => [...prev, ...newTasks]);
    setCurrentBoardId(newBoard.id);
    setContextMenuBoard(null);
  };

  const renameBoard = (board) => {
    setBoardToRename(board);
    setRenameInput(board.title);
    setShowRenameModal(true);
    setContextMenuBoard(null);
  };

  const confirmRenameBoard = () => {
    if (!boardToRename || !renameInput.trim()) return;

    const newTitle = renameInput.trim();
    if (newTitle && newTitle !== boardToRename.title) {
      setBoards(prev => prev.map(b =>
        b.id === boardToRename.id ? { ...b, title: newTitle } : b
      ));
    }

    setShowRenameModal(false);
    setBoardToRename(null);
    setRenameInput('');
  };

  const deleteBoard = (board) => {
    if (confirm(`Delete board "${board.title}"? This will permanently delete all columns and tasks in this board.`)) {
      setBoards(prev => prev.filter(b => b.id !== board.id));
      // Switch to another board if current one is deleted
      const remainingBoards = boards.filter(b => b.id !== board.id);
      setCurrentBoardId(remainingBoards[0]?.id || 'default');
    }
    setContextMenuBoard(null);
  };

  // Close context menu when clicking elsewhere
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (contextMenuBoard) {
        setContextMenuBoard(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [contextMenuBoard]);

  const handleDragEnd = (e) => {
    e.stopPropagation(); // Prevent event bubbling to column drag handlers
    setDraggedTask(null);
    setDraggedOverColumn(null);
  };

  // Column drag functions
  const handleColumnDragStart = (e, columnIndex) => {
    setDraggedColumn(columnIndex);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleColumnDragOver = (e, columnIndex) => {
    e.preventDefault();
    if (draggedColumn !== null && draggedColumn !== columnIndex) {
      setDraggedOverColumnIndex(columnIndex);
    }
  };

  const handleColumnDragLeave = () => {
    setDraggedOverColumnIndex(null);
  };

  const handleColumnDrop = (e, dropIndex) => {
    e.preventDefault();

    if (draggedColumn !== null && draggedColumn !== dropIndex) {
      const newColumns = [...columns];
      const draggedItem = newColumns[draggedColumn];

      // Remove dragged item
      newColumns.splice(draggedColumn, 1);

      // Insert at new position
      newColumns.splice(dropIndex, 0, draggedItem);

      setColumns(newColumns);
      // Also update the board in boards array
      setBoards(prev => prev.map(board =>
        board.id === currentBoardId
          ? { ...board, columns: newColumns }
          : board
      ));
    }

    setDraggedColumn(null);
    setDraggedOverColumnIndex(null);
  };

  const handleColumnDragEnd = () => {
    setDraggedColumn(null);
    setDraggedOverColumnIndex(null);
  };

  // Add new column
  const openCreationModal = (type) => {
    setCreationModalTab(type);
    setCreationInput('');
    setShowCreationModal(true);
  };

  const createItem = () => {
    if (!creationInput.trim()) return;

    switch (creationModalTab) {
      case 'board':
        // Generate unique column IDs for the new board
        const newBoard = {
          id: `board_${Date.now()}`,
          title: creationInput.trim(),
          columns: [
            { id: `col_todo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, title: "To Do" },
            { id: `col_doing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, title: "Doing" },
            { id: `col_done_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, title: "Done" }
          ]
        };
        setBoards(prev => [...prev, newBoard]);
        setCurrentBoardId(newBoard.id);
        break;

      case 'project':
        const newProject = {
          id: `project_${Date.now()}`,
          name: creationInput.trim()
        };
        setProjects(prev => [...prev, newProject]);
        break;

      case 'column':
        const newColumn = {
          id: `col_${Date.now()}`,
          title: creationInput.trim()
        };
        // Update both local columns state and the board in boards array
        setColumns(prev => [...prev, newColumn]);
        setBoards(prev => prev.map(board =>
          board.id === currentBoardId
            ? { ...board, columns: [...board.columns, newColumn] }
            : board
        ));
        break;
    }

    setShowCreationModal(false);
    setCreationInput('');
  };

  // Context menu functions
  const handleTaskContextMenu = (e, task) => {
    e.preventDefault();
    setContextMenuTask(task);
    setContextMenu({
      x: e.clientX,
      y: e.clientY
    });
  };

  const renameTask = (taskId) => {
    const taskToRename = tasks.find(task => task.id === taskId);
    if (taskToRename) {
      setEditingTaskId(taskId);
      setEditingTaskText(taskToRename.text);
    }
    setContextMenu(null);
  };

  const duplicateTask = (taskId) => {
    const taskToDuplicate = tasks.find(task => task.id === taskId);
    if (taskToDuplicate) {
      const duplicatedTask = {
        ...taskToDuplicate,
      id: Date.now(),
        text: `${taskToDuplicate.text} (Copy)`
      };
      setTasks(prev => [...prev, duplicatedTask]);
    }
    setContextMenu(null);
  };

  const openColorPicker = (taskId) => {
    setContextMenuTask({ id: taskId });
    setShowColorPicker(true);
    setContextMenu(null);
  };

  const applyTaskColor = () => {
    if (contextMenuTask) {
      setTasks(prev => prev.map(task =>
        task.id === contextMenuTask.id ? { ...task, color: selectedColor } : task
      ));
    }
    setShowColorPicker(false);
    setContextMenuTask(null);
  };

  const openLabelModal = (taskId) => {
    setContextMenuTask({ id: taskId });
    setShowLabelModal(true);
    setLabelText('');
    setSelectedColor('#3b82f6');
    setContextMenu(null);
  };

  const addLabelToTask = () => {
    if (contextMenuTask && labelText.trim()) {
      const newLabel = { text: labelText.trim(), color: selectedColor };

      // Add label to task
      setTasks(prev => prev.map(task =>
        task.id === contextMenuTask.id ? {
          ...task,
          labels: [...(task.labels || []), newLabel]
        } : task
      ));

      // Add to global available labels if not already there
      setAvailableLabels(prev => {
        const exists = prev.some(label =>
          label.text === newLabel.text && label.color === newLabel.color
        );
        if (!exists) {
          return [...prev, newLabel];
        }
        return prev;
      });
    }
    setShowLabelModal(false);
    setContextMenuTask(null);
    setLabelText('');
  };

  const removeLabelFromTask = (taskId, labelIndex) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? {
        ...task,
        labels: task.labels.filter((_, index) => index !== labelIndex)
      } : task
    ));
  };

  const deleteColumn = (columnId) => {
    // Prevent deleting the last column
    if (columns.length <= 1) {
      alert('Cannot delete the last column. Boards must have at least one column.');
      setShowColumnMenu(false);
      setSelectedColumnId(null);
      return;
    }

    // Get column info and task count
    const columnToDelete = columns.find(col => col.id === columnId);
    const tasksToMove = tasks.filter(task => task.columnId === columnId);
    const availableColumns = columns.filter(col => col.id !== columnId);

    // Ask for confirmation
    const message = `Delete column "${columnToDelete?.title}"?\n\nThis will move ${tasksToMove.length} task${tasksToMove.length !== 1 ? 's' : ''} to "${availableColumns[0]?.title}" and cannot be undone.`;
    if (!window.confirm(message)) {
      setShowColumnMenu(false);
      setSelectedColumnId(null);
      return;
    }

    // Move tasks from deleted column to the first available column
    if (availableColumns.length > 0) {
      // Move tasks to the first available column
      setTasks(prev => prev.map(task =>
        task.columnId === columnId
          ? { ...task, columnId: availableColumns[0].id }
          : task
      ));
    } else {
      // If no other columns, just remove the tasks (this shouldn't happen due to the check above)
      setTasks(prev => prev.filter(task => task.columnId !== columnId));
    }

    // Remove the column from both local state and board in boards array
    setColumns(prev => prev.filter(column => column.id !== columnId));
    setBoards(prev => prev.map(board =>
      board.id === currentBoardId
        ? { ...board, columns: board.columns.filter(column => column.id !== columnId) }
        : board
    ));

    // Close the menu
    setShowColumnMenu(false);
    setSelectedColumnId(null);
  };

  const deleteAllCardsInColumn = (columnId) => {
    const columnToClear = columns.find(col => col.id === columnId);
    const tasksInColumn = tasks.filter(task => task.columnId === columnId);

    // Ask for confirmation
    const message = `Delete all cards in "${columnToClear?.title}"?\n\nThis will permanently delete ${tasksInColumn.length} task${tasksInColumn.length !== 1 ? 's' : ''} and cannot be undone.`;
    if (!window.confirm(message)) {
      setShowColumnMenu(false);
      setSelectedColumnId(null);
      return;
    }

    // Remove all tasks in this column
    setTasks(prev => prev.filter(task => task.columnId !== columnId));

    // Close the menu
    setShowColumnMenu(false);
    setSelectedColumnId(null);
  };

  const handleColumnContextMenu = (e, columnId) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedColumnId(columnId);
    setColumnMenuPosition({ x: e.clientX, y: e.clientY });
    setShowColumnMenu(true);
    // Close task context menu if open
    setContextMenu(null);
  };

  // Close context menus when clicking elsewhere
  useEffect(() => {
    const handleClickOutside = () => {
      setContextMenu(null);
      setShowColumnMenu(false);
    };
    if (contextMenu || showColumnMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [contextMenu, showColumnMenu]);

  // Project management functions
  const handleDeleteProject = (projectId) => {
    setProjects(prev => prev.filter(project => project.id !== projectId));
    if (sessionProjectId === projectId) {
      setSessionProjectId('');
    }
  };

  // Session and timer functions
  const calculateEarnings = (durationMs) => {
    const minutes = Math.floor(durationMs / (1000 * 60));
    const xpEarned = minutes * 1; // 1 XP per minute
    const coinsEarned = minutes * 2; // 2 coins per minute
    return { xpEarned, coinsEarned };
  };

  const recordSession = (durationMs) => {
    if (durationMs < 1000) return; // Don't record sessions shorter than 1 second

    const { xpEarned, coinsEarned } = calculateEarnings(durationMs);

    const newSession = {
      id: Date.now(),
      startTime: currentSessionStart,
      endTime: new Date().toISOString(),
      durationSec: Math.floor(durationMs / 1000),
      xpEarned,
      coinsEarned,
      projectId: sessionProjectId || null,
      description: sessionDescription || null,
      taskMovements: sessionTaskMovements
    };

    setSessions(prev => [newSession, ...prev]);
    setTotalXpEarned(prev => prev + xpEarned);
    setTotalCoinsEarned(prev => prev + coinsEarned);
    setXp(prev => prev + xpEarned);
    setCoins(prev => prev + coinsEarned);

    // Store session data for summary modal
    setLastSessionData(newSession);

    // Reset task movements for next session
    setSessionTaskMovements([]);

    // Update level based on total XP
    const newTotalXp = xp + xpEarned;
    const newLevel = Math.floor(newTotalXp / 100) + 1;
    if (newLevel > level) {
      setLevel(newLevel);
    }
  };

  const startTimer = () => {
    if (timerIsRunning) return;

    timerRunningRef.current = true;
    setTimerIsRunning(true);

    if (!currentSessionStart) {
      setCurrentSessionStart(new Date().toISOString());
      // Reset live earnings when starting a new session
      setLiveXpEarned(0);
      setLiveCoinsEarned(0);
    }

    const startTime = Date.now() - timerElapsedTime;

    const animate = () => {
      if (!timerRunningRef.current) return;

      const elapsed = Date.now() - startTime;
      setTimerElapsedTime(elapsed);

      // Calculate live earnings in real-time
      const minutes = Math.floor(elapsed / (1000 * 60));
      const currentLiveXp = minutes * xpPerMinute;
      const currentLiveCoins = minutes * coinsPerMinute;
      setLiveXpEarned(currentLiveXp);
      setLiveCoinsEarned(currentLiveCoins);

      const animationId = requestAnimationFrame(animate);
      setTimerAnimationId(animationId);
    };

    animate();
  };

  const pauseTimer = () => {
    timerRunningRef.current = false;
    setTimerIsRunning(false);
    if (timerAnimationId) {
      cancelAnimationFrame(timerAnimationId);
      setTimerAnimationId(null);
    }
    // Keep live earnings when paused so user can see what they've earned so far
  };

  const resetTimer = () => {
    if (timerIsRunning && currentSessionStart) {
      recordSession(timerElapsedTime);
      // Show session summary after a short delay to ensure state updates
      setTimeout(() => {
        setShowSessionSummary(true);
      }, 100);
    }

    timerRunningRef.current = false;
    setTimerIsRunning(false);
    if (timerAnimationId) {
      cancelAnimationFrame(timerAnimationId);
      setTimerAnimationId(null);
    }
    setTimerElapsedTime(0);
    setCurrentSessionStart(null);
    setLiveXpEarned(0);
    setLiveCoinsEarned(0);
  };

  const formatTime = (milliseconds) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
  };

  const getProjectName = (projectId) => {
    if (!projectId) return 'No Project';
    const project = projects.find(p => p.id === projectId);
    return project ? project.name : 'Unknown Project';
  };

  const closeSessionSummary = () => {
    setShowSessionSummary(false);
    setLastSessionData(null);
  };

  // Shop and loot box functions
  const openLootBox = (lootBox) => {
    // Ask for confirmation
    const confirmed = window.confirm(`Open "${lootBox.name}" for ${lootBox.price} ${lootBox.currency === 'coins' ? 'coins' : 'gems'}?`);
    if (!confirmed) return;

    // Check if user has enough currency
    const hasEnough = lootBox.currency === 'coins'
      ? coins >= lootBox.price
      : gems >= lootBox.price;

    if (!hasEnough) {
      setShopFeedback({ type: 'error', text: `Not enough ${lootBox.currency}!` });
      return;
    }

    // Deduct currency
    if (lootBox.currency === 'coins') {
      setCoins(prev => prev - lootBox.price);
    } else {
      setGems(prev => prev - lootBox.price);
    }

    // Calculate total weight for weighted random selection
    const totalWeight = lootBox.items.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;

    // Select item based on weights
    let selectedItem = lootBox.items[0];
    for (const item of lootBox.items) {
      random -= item.weight;
      if (random <= 0) {
        selectedItem = item;
            break;
          }
        }

    // Apply reward
    if (selectedItem.reward.type === 'xp') {
      setXp(prev => prev + selectedItem.reward.amount);
      setTotalXpEarned(prev => prev + selectedItem.reward.amount);
    } else if (selectedItem.reward.type === 'coins') {
      setCoins(prev => prev + selectedItem.reward.amount);
      setTotalCoinsEarned(prev => prev + selectedItem.reward.amount);
    } else if (selectedItem.reward.type === 'gems') {
      setGems(prev => prev + selectedItem.reward.amount);
    }

    setShopFeedback({
      type: 'success',
      text: `You got: ${selectedItem.icon} ${selectedItem.name}!`
    });
  };

  // Purchase regular shop item
  const purchaseItem = (item) => {
    // Ask for confirmation
    const confirmed = window.confirm(`Purchase "${item.name}" for ${item.price} ${item.currency === 'coins' ? 'coins' : 'gems'}?`);
    if (!confirmed) return;

    // Check if user has enough currency
    const hasEnough = item.currency === 'coins'
      ? coins >= item.price
      : gems >= item.price;

    if (!hasEnough) {
      setShopFeedback({ type: 'error', text: `Not enough ${item.currency}!` });
      return;
    }

    // Deduct currency
    if (item.currency === 'coins') {
      setCoins(prev => prev - item.price);
    } else {
      setGems(prev => prev - item.price);
    }

    setShopFeedback({
      type: 'success',
      text: `Successfully purchased: ${item.icon} ${item.name}!`
    });
  };

  const addLootBoxItem = () => {
    const newId = Math.max(...lootBoxItems.map(item => item.id), 0) + 1;
    setLootBoxItems(prev => [...prev, { id: newId, name: '', weight: 1, icon: '🎁' }]);
  };

  const removeLootBoxItem = (id) => {
    if (lootBoxItems.length > 1) {
      setLootBoxItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const updateLootBoxItem = (id, field, value) => {
    setLootBoxItems(prev => prev.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const createShopItem = () => {
    if (editingShopItem) {
      saveEditedShopItem();
      return;
    }

    if (shopItemModalTab === 'normal') {
      if (!newShopItemName.trim() || !newShopItemPrice) {
        setShopFeedback({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

      const newItem = {
        id: `item_${Date.now()}`,
        name: newShopItemName.trim(),
        description: newShopItemDescription.trim(),
        price: parseInt(newShopItemPrice),
        currency: newShopItemCurrency,
        icon: newShopItemIcon,
        type: 'normal'
      };

      setShopItems(prev => [...prev, newItem]);
      setShopFeedback({ type: 'success', text: 'Item created successfully!' });
    } else {
      if (!lootBoxName.trim() || !lootBoxPrice || lootBoxItems.some(item => !item.name.trim())) {
        setShopFeedback({ type: 'error', text: 'Please fill in all required fields.' });
        return;
      }

      const newLootBox = {
        id: `lootbox_${Date.now()}`,
        name: lootBoxName.trim(),
        description: lootBoxDescription.trim(),
        price: parseInt(lootBoxPrice),
        currency: lootBoxCurrency,
        icon: '🎁',
        type: 'lootbox',
        items: lootBoxItems.map(item => ({
          name: item.name,
          icon: item.icon,
          weight: item.weight,
          reward: { type: 'xp', amount: 10 } // Default reward - could be made configurable
        }))
      };

      setShopItems(prev => [...prev, newLootBox]);
      setShopFeedback({ type: 'success', text: 'Loot box created successfully!' });
    }

    // Reset form
    setNewShopItemName('');
    setNewShopItemDescription('');
    setNewShopItemPrice('');
    setNewShopItemIcon('🎁');
    setLootBoxName('');
    setLootBoxDescription('');
    setLootBoxPrice('');
    setLootBoxItems([{ id: 1, name: '', weight: 1, icon: '🎁' }]);
    setEditingShopItem(null);
    setShowAddShopItemModal(false);
  };

  // Remove shop item
  const removeShopItem = (itemId) => {
    if (window.confirm('Are you sure you want to delete this shop item? This action cannot be undone.')) {
      setShopItems(prev => prev.filter(item => item.id !== itemId));
      setShopFeedback({ type: 'success', text: 'Item removed successfully!' });
    }
  };

  // Edit shop item - populate modal with existing data
  const editShopItem = (item) => {
    if (item.type === 'lootbox') {
      setShopItemModalTab('lootbox');
      setLootBoxName(item.name);
      setLootBoxDescription(item.description);
      setLootBoxPrice(item.price);
      setLootBoxCurrency(item.currency);
      setLootBoxItems(item.items || []);
    } else {
      setShopItemModalTab('normal');
      setNewShopItemName(item.name);
      setNewShopItemDescription(item.description);
      setNewShopItemPrice(item.price);
      setNewShopItemCurrency(item.currency);
      setNewShopItemIcon(item.icon);
    }
    setEditingShopItem(item);
    setShowAddShopItemModal(true);
  };

  // Save edited shop item
  const saveEditedShopItem = () => {
    if (!editingShopItem) return;

    if (shopItemModalTab === 'normal') {
      if (!newShopItemName.trim() || !newShopItemPrice) {
        setShopFeedback({ type: 'error', text: 'Please fill in all required fields.' });
        return;
      }

      const updatedItem = {
        ...editingShopItem,
        name: newShopItemName.trim(),
        description: newShopItemDescription.trim(),
        price: parseInt(newShopItemPrice),
        currency: newShopItemCurrency,
        icon: newShopItemIcon,
        type: 'normal'
      };

      setShopItems(prev => prev.map(item =>
        item.id === editingShopItem.id ? updatedItem : item
      ));
      setShopFeedback({ type: 'success', text: 'Item updated successfully!' });
    } else {
      if (!lootBoxName.trim() || !lootBoxPrice || lootBoxItems.some(item => !item.name.trim())) {
        setShopFeedback({ type: 'error', text: 'Please fill in all required fields.' });
        return;
      }

      const updatedLootBox = {
        ...editingShopItem,
        name: lootBoxName.trim(),
        description: lootBoxDescription.trim(),
        price: parseInt(lootBoxPrice),
        currency: lootBoxCurrency,
        icon: '🎁',
        type: 'lootbox',
        items: lootBoxItems.map(item => ({
          id: item.id,
          name: item.name.trim(),
          weight: item.weight,
          icon: item.icon,
          reward: item.reward || { type: 'xp', amount: 10 }
        }))
      };

      setShopItems(prev => prev.map(item =>
        item.id === editingShopItem.id ? updatedLootBox : item
      ));
      setShopFeedback({ type: 'success', text: 'Loot box updated successfully!' });
    }

    // Reset form and close modal
    setNewShopItemName('');
    setNewShopItemDescription('');
    setNewShopItemPrice('');
    setNewShopItemIcon('🎁');
    setLootBoxName('');
    setLootBoxDescription('');
    setLootBoxPrice('');
    setLootBoxItems([{ id: 1, name: '', weight: 1, icon: '🎁' }]);
    setEditingShopItem(null);
    setShowAddShopItemModal(false);
  };

  // Analytics and filtering functions
  const getFilteredSessions = () => {
    let filtered = sessions;

    // Date filtering
    if (statsDateFilter !== 'all') {
      if (statsDateFilter === 'custom' && customDateRange.start && customDateRange.end) {
        // Custom date range
        const startDate = new Date(customDateRange.start);
        const endDate = new Date(customDateRange.end);
        endDate.setHours(23, 59, 59, 999); // Include the entire end date

        filtered = filtered.filter(session => {
          const sessionDate = new Date(session.startTime);
          return sessionDate >= startDate && sessionDate <= endDate;
        });
      } else {
        // Preset time periods
        const days = statsDateFilter === '7d' ? 7 : statsDateFilter === '30d' ? 30 : 90;
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        filtered = filtered.filter(session =>
          new Date(session.startTime) >= cutoffDate
        );
      }
    }

    // Project filtering
    if (statsProjectFilter !== 'all') {
      filtered = filtered.filter(session =>
        session.projectId === statsProjectFilter
      );
    }

    return filtered;
  };

  const getProductivityData = () => {
    const filteredSessions = getFilteredSessions();
    const days = [];

    // Create data points for the last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const daySessions = filteredSessions.filter(session =>
        session.startTime.startsWith(dateStr)
      );

      const totalMinutes = daySessions.reduce((sum, session) => sum + (session.durationSec / 60), 0);

      days.push({
        date: dateStr,
        minutes: totalMinutes,
        sessions: daySessions.length,
        xpEarned: daySessions.reduce((sum, session) => sum + session.xpEarned, 0)
      });
    }

    return days;
  };

  const getStatsSummary = () => {
    const filteredSessions = getFilteredSessions();

      return {
      totalSessions: filteredSessions.length,
      totalTime: filteredSessions.reduce((sum, s) => sum + s.durationSec, 0),
      totalXp: filteredSessions.reduce((sum, s) => sum + s.xpEarned, 0),
      totalCoins: filteredSessions.reduce((sum, s) => sum + s.coinsEarned, 0),
      averageSession: filteredSessions.length > 0
        ? filteredSessions.reduce((sum, s) => sum + s.durationSec, 0) / filteredSessions.length
        : 0,
      mostProductiveDay: getMostProductiveDay(filteredSessions),
      projectBreakdown: getProjectBreakdown(filteredSessions)
    };
  };

  const getMostProductiveDay = (sessions) => {
    const dayStats = {};

    sessions.forEach(session => {
      const day = new Date(session.startTime).toLocaleDateString();
      if (!dayStats[day]) {
        dayStats[day] = { minutes: 0, sessions: 0 };
      }
      dayStats[day].minutes += session.durationSec / 60;
      dayStats[day].sessions += 1;
    });

    let mostProductive = { day: 'None', minutes: 0 };
    Object.entries(dayStats).forEach(([day, stats]) => {
      if (stats.minutes > mostProductive.minutes) {
        mostProductive = { day, minutes: stats.minutes };
      }
    });

    return mostProductive;
  };

  const getProjectBreakdown = (sessions) => {
    const projectStats = {};

    sessions.forEach(session => {
      const projectId = session.projectId || 'no-project';
      if (!projectStats[projectId]) {
        projectStats[projectId] = { sessions: 0, time: 0, xp: 0 };
      }
      projectStats[projectId].sessions += 1;
      projectStats[projectId].time += session.durationSec;
      projectStats[projectId].xp += session.xpEarned;
    });

    return Object.entries(projectStats).map(([projectId, stats]) => ({
      projectId,
      projectName: projectId === 'no-project' ? 'No Project' :
        projects.find(p => p.id === projectId)?.name || 'Unknown',
      ...stats
    }));
  };

  const renderProductivityChart = () => {
    const data = getProductivityData();
    const maxMinutes = Math.max(...data.map(d => d.minutes), 1);

    return (
      <div className="chart-container">
        <h3>Daily Productivity (Last 7 Days)</h3>
        <div className="chart">
          <svg viewBox="0 0 700 300" className="productivity-chart">
            {/* Grid lines */}
            <line x1="50" y1="240" x2="650" y2="240" stroke="#e5e7eb" strokeWidth="1"/>
            <line x1="50" y1="180" x2="650" y2="180" stroke="#e5e7eb" strokeWidth="1"/>
            <line x1="50" y1="120" x2="650" y2="120" stroke="#e5e7eb" strokeWidth="1"/>
            <line x1="50" y1="60" x2="650" y2="60" stroke="#e5e7eb" strokeWidth="1"/>

            {/* Data points and line */}
            {data.map((point, index) => {
              const x = (index / (data.length - 1)) * 600 + 50;
              const y = 270 - (point.minutes / maxMinutes) * 210;
              const nextPoint = data[index + 1];
              const nextX = nextPoint ? ((index + 1) / (data.length - 1)) * 600 + 50 : null;
              const nextY = nextPoint ? 270 - (nextPoint.minutes / maxMinutes) * 210 : null;

              return (
                <g key={index}>
                  {/* Line to next point */}
                  {nextX && (
                    <line
                      x1={x} y1={y} x2={nextX} y2={nextY}
                      stroke="#3b82f6" strokeWidth="2"
                    />
                  )}
                  {/* Data point */}
                  <circle
                    cx={x} cy={y} r="4"
                    fill="#3b82f6"
                    className="chart-point"
                  />
                  {/* Tooltip */}
                  <title>{`${point.date}: ${point.minutes.toFixed(1)} minutes, ${point.sessions} sessions`}</title>
                </g>
              );
            })}
          </svg>

          {/* Y-axis labels */}
          <div className="y-axis-labels">
            <span>{maxMinutes.toFixed(0)}m</span>
            <span>{(maxMinutes * 0.75).toFixed(0)}m</span>
            <span>{(maxMinutes * 0.5).toFixed(0)}m</span>
            <span>{(maxMinutes * 0.25).toFixed(0)}m</span>
            <span>0m</span>
          </div>
        </div>
      </div>
    );
  };

  const statsSummary = getStatsSummary();
  const filteredSessions = getFilteredSessions();

  return (
    <div className="app">
      {/* HEADER — Toolbar + Avatar */}
      <div className="top-bar">
        <nav className="toolbar">
          <button
            onClick={() => setCurrentPage('kanban')}
            className={currentPage === 'kanban' ? 'active' : ''}
            title="Kanban Board"
          >
            <img src={homeIcon} alt="Kanban" className="toolbar-icon" />
          </button>
          <button
            onClick={() => setCurrentPage('quests')}
            className={currentPage === 'quests' ? 'active' : ''}
            title="Quests"
          >
            <img src={questsIcon} alt="Quests" className="toolbar-icon pixel-icon" />
          </button>
          <button
            onClick={() => setCurrentPage('stats')}
            className={currentPage === 'stats' ? 'active' : ''}
            title="Stats"
          >
            <img src={statsIcon} alt="Stats" className="toolbar-icon" />
          </button>
          <button
            onClick={() => setCurrentPage('shop')}
            className={currentPage === 'shop' ? 'active' : ''}
            title="Shop"
          >
            <img src={shopIcon} alt="Shop" className="toolbar-icon" />
          </button>
          <button
            onClick={() => setCurrentPage('settings')}
            className={currentPage === 'settings' ? 'active' : ''}
            title="Settings"
          >
            <img src={settingsIcon} alt="Settings" className="toolbar-icon" />
          </button>
        </nav>

        {/* Timer in header center */}
        <div className="timer-section">
          <div className="timer-container">
            <div className="timer-display">
              <div className="timer-time">{formatTime(timerElapsedTime)}</div>
            </div>
            {timerIsRunning && (liveXpEarned > 0 || liveCoinsEarned > 0) && (
              <div className="live-earnings">
                <div className="live-earning-item">
                  <span className="live-xp">+{liveXpEarned} XP</span>
                </div>
                <div className="live-earning-item">
                  <span className="live-coins">+{liveCoinsEarned} coins</span>
                </div>
              </div>
            )}
            <div className="timer-controls">
              {!timerIsRunning ? (
                <img src={playIcon} alt="Play" className="timer-icon" onClick={startTimer} />
              ) : (
                <img src={pauseIcon} alt="Pause" className="timer-icon" onClick={pauseTimer} />
              )}
              <img src={stopIcon} alt="Stop" className="timer-icon" onClick={resetTimer} />
            </div>
          </div>
        </div>

        <div className="avatar-info">
          <div className="currencies">
            <div className="currency coin">
              <span className="currency-icon">🪙</span>
              <span className="currency-amount">{coins + (timerIsRunning ? liveCoinsEarned : 0)}</span>
            </div>
            <div
              className="currency gem"
              onClick={() => {
                setShowGemPurchaseModal(true);
                setShowInsufficientFunds(false);
              }}
              style={{ cursor: 'pointer' }}
              title="Click to buy gems with coins"
            >
              <span className="currency-icon">💎</span>
              <span className="currency-amount">{gems}</span>
            </div>
          {(dailyGoalsEnabled || weeklyGoalsEnabled) && (
            <div
              className="goals-indicator"
              onClick={scrollToWeeklyGoals}
              title={`Click to view ${dailyGoalsEnabled && weeklyGoalsEnabled ? 'goals' : dailyGoalsEnabled ? 'daily goals' : 'weekly goals'} settings`}
              style={{ cursor: 'pointer' }}
            >
              <span className="currency-amount">
                {dailyGoalsEnabled ? `☀️ ${formatGoalProgress(getDailyProgress())}` : ''}
                {dailyGoalsEnabled && weeklyGoalsEnabled ? ' | ' : ''}
                {weeklyGoalsEnabled ? `📊 ${getWeeklyProgress().current}/${getWeeklyProgress().target}` : ''}
              </span>
            </div>
          )}
              </div>

          <div className="user-details">
            <p>
                <strong onDoubleClick={() => setEditingUsername(true)} title="Double-click to edit username">
                  {username}
                </strong>
            </p>
            <p>Level: {level}</p>
            <p>XP: {xp + (timerIsRunning ? liveXpEarned : 0)} / {getTotalXpForLevel(level + 1)}</p>
            <div className="xp-bar">
              <div
                className="xp-progress"
                style={{ width: `${getXpProgress().percentage}%` }}
              ></div>
            </div>
          </div>

          <div className="avatar" title="Click to change avatar" onClick={handleAvatarClick} style={{ cursor: 'pointer' }}>
            <img src={avatarImage} alt="User avatar" />
          </div>

          {/* Hidden file input for avatar upload */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarChange}
            accept="image/*"
            style={{ display: 'none' }}
          />
        </div>
      </div>

      {/* KANBAN BOARD PAGE */}
      {currentPage === 'kanban' && (
      <div className="area area3">
        <div className="kanban-header">
          <div className="header-left">
            <div className="board-selector-area">
              <div className="board-selector">
                <div className="board-tabs">
                  {boards.map((board, index) => (
                    <div
                      key={board.id}
                      className={`board-tab-container ${dragOverBoardId === board.id ? 'drag-over' : ''}`}
                      draggable="true"
                      onDragStart={(e) => handleBoardDragStart(e, board.id)}
                      onDragOver={(e) => handleBoardDragOver(e, board.id)}
                      onDragLeave={handleBoardDragLeave}
                      onDrop={(e) => handleBoardDrop(e, board.id)}
                      onDragEnd={handleBoardDragEnd}
                    >
                      <button
                        className={`board-tab ${currentBoardId === board.id ? 'active' : ''} ${draggedBoardId === board.id ? 'dragging' : ''}`}
                        onClick={() => setCurrentBoardId(board.id)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          setContextMenuBoard(board);
                          setContextMenuPosition({ x: e.clientX, y: e.clientY });
                        }}
                      >
                        <span className="board-tab-title">{board.title}</span>
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  className="create-board-btn"
                  onClick={() => openCreationModal('board')}
                  title="Create new board"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="header-center">
            <div className="session-controls">
              <div className="session-input-group">
                <label htmlFor="session-description" className="session-label">Description:</label>
                <input
                  id="session-description"
                  type="text"
                  value={sessionDescription}
                  onChange={(e) => setSessionDescription(e.target.value)}
                  placeholder="Optional session description"
                  className="session-description-input"
                />
              </div>

              <div className="session-input-group">
                <label htmlFor="session-project" className="session-label">Project:</label>
                <div className="project-management-row">
                  <select
                    id="session-project"
                    value={sessionProjectId}
                    onChange={(e) => setSessionProjectId(e.target.value)}
                    className="session-project-select"
                  >
                    <option value="">No project</option>
                    {projects.map(project => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>

                  <button
                    className="create-project-btn-small"
                    onClick={() => openCreationModal('project')}
                    title="Create new project"
                  >
                    +
                  </button>

                  {sessionProjectId && (
                    <button
                      className="delete-selected-project-btn"
                      onClick={() => {
                        const project = projects.find(p => p.id === sessionProjectId);
                        if (project && window.confirm(`Delete project "${project.name}"? This will remove it from all sessions.`)) {
                          handleDeleteProject(sessionProjectId);
                        }
                      }}
                      title="Delete selected project"
                    >
                      ✕
                    </button>
              )}
            </div>
          </div>
            </div>
          </div>
        </div>

        <div className="kanban-board">
          {columns.map((column, columnIndex) => {
            const columnTasks = tasks.filter(task => task.columnId === column.id);

            return (
            <div
              key={column.id}
                className={`kanban-column ${draggedOverColumn === column.id ? 'drag-over' : ''} ${draggedOverColumnIndex === columnIndex ? 'column-drag-over' : ''}`}
              draggable
                onDragStart={(e) => handleColumnDragStart(e, columnIndex)}
              onDragOver={(e) => {
                  // Handle both task drag-over and column drag-over
                  if (draggedTask) {
                    handleDragOver(e, column.id);
                  } else if (draggedColumn !== null) {
                    handleColumnDragOver(e, columnIndex);
                  }
                }}
                onDragLeave={(e) => {
                  // Handle both task drag-leave and column drag-leave
                  if (draggedTask) {
                    handleDragLeave(e);
                  } else if (draggedColumn !== null) {
                    handleColumnDragLeave(e);
                  }
              }}
              onDrop={(e) => {
                  // Handle both task drops and column drops
                  if (draggedTask) {
                    handleDrop(e, column.id);
                  } else if (draggedColumn !== null) {
                    handleColumnDrop(e, columnIndex);
                  }
                }}
                onDragEnd={handleColumnDragEnd}
              >
                <div className="column-header">
                {editingColumnId === column.id ? (
                  <input
                    type="text"
                      value={editingColumnText}
                      onChange={(e) => setEditingColumnText(e.target.value)}
                      onBlur={() => {
                        if (editingColumnText.trim()) {
                          updateColumnTitle(column.id, editingColumnText.trim());
                        }
                        setEditingColumnId(null);
                        setEditingColumnText('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (editingColumnText.trim()) {
                            updateColumnTitle(column.id, editingColumnText.trim());
                          }
                          setEditingColumnId(null);
                          setEditingColumnText('');
                        } else if (e.key === 'Escape') {
                          setEditingColumnId(null);
                          setEditingColumnText('');
                        }
                      }}
                    autoFocus
                      className="column-title-input"
                  />
                ) : (
                    <h3
                      onDoubleClick={() => {
                        setEditingColumnId(column.id);
                        setEditingColumnText(column.title);
                      }}
                      onContextMenu={(e) => handleColumnContextMenu(e, column.id)}
                      title="Double-click to edit • Right-click for options"
                      style={{ cursor: 'pointer' }}
                    >
                    {column.title}
                  </h3>
                )}
                  <span className="task-count">{columnTasks.length}</span>
              </div>
                <div className="column-content">
                  {columnTasks.length === 0 ? (
                    <div className="empty-column">
                      <div className="add-task">
                        {showAddTaskInput[column.id] ? (
                          <>
                            <input
                              type="text"
                              placeholder={`Add task to ${column.title}...`}
                              value={newTaskText[column.id] || ''}
                              onChange={(e) => setNewTaskText(prev => ({ ...prev, [column.id]: e.target.value }))}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  addTask(column.id);
                                } else if (e.key === 'Escape') {
                                  setShowAddTaskInput(prev => ({ ...prev, [column.id]: false }));
                                }
                              }}
                              autoFocus
                            />
                            <div className="add-task-buttons">
                              <button className="add-task-btn confirm" onClick={() => addTask(column.id)}>✓</button>
                              <button className="add-task-btn cancel" onClick={() => setShowAddTaskInput(prev => ({ ...prev, [column.id]: false }))}>✕</button>
                            </div>
                          </>
                        ) : (
                          <button className="add-task-trigger" onClick={() => toggleAddTaskInput(column.id)}>+</button>
                        )}
                        </div>
              </div>
                  ) : (
                    <>
                      {columnTasks.map((task) => (
                    <div
                      key={task.id}
                          className={`task-card ${draggedTask?.id === task.id ? 'dragging' : ''}`}
                          style={{
                            '--task-bg': task.color || '#ffffff',
                            '--task-bg-hover': task.color ? `${task.color}dd` : '#f9fafb',
                            '--task-color': task.color ? '#ffffff' : '#1f2937'
                          }}
                      draggable
                          onDragStart={(e) => handleDragStart(e, task)}
                          onDragEnd={(e) => handleDragEnd(e)}
                      onContextMenu={(e) => handleTaskContextMenu(e, task)}
                    >
                      {editingTaskId === task.id ? (
                        <input
                          type="text"
                          value={editingTaskText}
                              onChange={(e) => setEditingTaskText(e.target.value)}
                              onBlur={() => {
                                if (editingTaskText.trim()) {
                                  updateTask(task.id, editingTaskText.trim());
                                }
                                setEditingTaskId(null);
                                setEditingTaskText('');
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  if (editingTaskText.trim()) {
                                    updateTask(task.id, editingTaskText.trim());
                                  }
                                  setEditingTaskId(null);
                                  setEditingTaskText('');
                                } else if (e.key === 'Escape') {
                                  setEditingTaskId(null);
                                  setEditingTaskText('');
                                }
                              }}
                          autoFocus
                              className="task-edit-input"
                        />
                      ) : (
                            <>
                              <div
                                className="task-text"
                                title="Right-click for options"
                              >
                          {task.text}
                        </div>

                      {task.labels && task.labels.length > 0 && (
                        <div className="task-labels">
                            {task.labels.map((label, index) => (
                              <span
                                key={index}
                                className="task-label"
                                style={{
                                  backgroundColor: typeof label === 'string' ? '#3b82f6' : `${label.color}20`,
                                  color: typeof label === 'string' ? '#ffffff' : label.color,
                                  border: typeof label === 'string' ? 'none' : `1px solid ${label.color}`
                                }}
                              >
                                <span className="label-text">
                                  {typeof label === 'string' ? label : label.text}
                                </span>
                                <button
                                  className="label-remove-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                    removeLabelFromTask(task.id, index);
                                }}
                                  title="Remove label"
                              >
                                  ×
                                </button>
                              </span>
                            ))}
                        </div>
                      )}
                            </>
                      )}
                    </div>
                  ))}
                <div className="add-task">
                  {showAddTaskInput[column.id] ? (
                    <>
                      <input
                        type="text"
                        value={newTaskText[column.id] || ''}
                        onChange={(e) => setNewTaskText(prev => ({ ...prev, [column.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            addTask(column.id);
                          } else if (e.key === 'Escape') {
                            setShowAddTaskInput(prev => ({ ...prev, [column.id]: false }));
                          }
                        }}
                        autoFocus
                      />
                      <div className="add-task-buttons">
                        <button className="add-task-btn confirm" onClick={() => addTask(column.id)}>✓</button>
                        <button className="add-task-btn cancel" onClick={() => setShowAddTaskInput(prev => ({ ...prev, [column.id]: false }))}>✕</button>
                      </div>
                    </>
                  ) : (
                    <button className="add-task-trigger" onClick={() => toggleAddTaskInput(column.id)}>+</button>
                  )}
                </div>
                    </>
              )}
                      </div>
                    </div>
                  );
                })}

          {/* Add Column Button */}
          <div className="add-column-btn" onClick={() => openCreationModal('column')}>
            <div className="add-column-content">
              <span>+</span>
              </div>
          </div>
        </div>

      {/* Context Menu */}
        {contextMenu && contextMenuTask && (
        <div
          className="context-menu"
          style={{
              left: contextMenu.x,
              top: contextMenu.y
            }}
          >
            <div className="context-menu-item" onClick={() => renameTask(contextMenuTask.id)}>
               Rename
            </div>
            <div className="context-menu-item" onClick={() => duplicateTask(contextMenuTask.id)}>
               Duplicate
        </div>
            <div className="context-menu-item" onClick={() => deleteTask(contextMenuTask.id)}>
               Delete
                      </div>
            <div className="context-menu-item" onClick={() => openColorPicker(contextMenuTask.id)}>
               Change Color
            </div>
            <div className="context-menu-item" onClick={() => openLabelModal(contextMenuTask.id)}>
               Add Label
            </div>
        </div>
      )}

      {/* Column Context Menu */}
        {showColumnMenu && selectedColumnId && (
        <div
            className="context-menu"
          style={{
              left: columnMenuPosition.x,
              top: columnMenuPosition.y
            }}
          >
            <div className="context-menu-item delete" onClick={() => deleteAllCardsInColumn(selectedColumnId)}>
             Delete All Cards
            </div>
            <div className="context-menu-item" onClick={() => deleteColumn(selectedColumnId)}>
             Delete Column
            </div>
          </div>
        )}

        {/* Color Picker Modal */}
        {showColorPicker && (
          <div className="modal-backdrop" onClick={() => setShowColorPicker(false)}>
            <div className="modal color-picker-modal" onClick={(e) => e.stopPropagation()}>
              <h3>🎨 Choose Color</h3>
              <div className="color-picker-options">
                <div className="color-grid">
                  {['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#374151', '#1f2937', '#111827'].map(color => (
          <button
                      key={color}
                      className={`color-option ${selectedColor === color ? 'selected' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setSelectedColor(color)}
                    />
                  ))}
                </div>
                <div className="custom-color-input">
                  <label>Custom color:</label>
                  <input
                    type="color"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button className="modal-cancel-btn" onClick={() => setShowColorPicker(false)}>
                  Cancel
                </button>
                <button className="modal-submit-btn" onClick={applyTaskColor}>
                  Apply Color
          </button>
              </div>
            </div>
        </div>
      )}

        {/* Label Creation Modal */}
      {showLabelModal && (
        <div className="modal-backdrop" onClick={() => setShowLabelModal(false)}>
          <div className="modal label-modal" onClick={(e) => e.stopPropagation()}>
              <h3>🏷️ Add Label</h3>
              <div className="label-form">
                {/* Existing Labels Section */}
                {availableLabels.length > 0 && (
                  <div className="existing-labels">
                    <p>Existing labels (click to reuse, ✕ to remove):</p>
                    <div className="labels-list">
                      {availableLabels.map((label, index) => (
                        <div key={`${label.text}-${label.color}-${index}`} className="label-item">
                          <button
                            className="label-preview"
                            style={{ backgroundColor: label.color }}
                            onClick={() => {
                              setLabelText(label.text);
                              setSelectedColor(label.color);
                            }}
                            title={`Use existing label: ${label.text}`}
                          >
                            {label.text}
                          </button>
                          <button
                            className="label-remove-btn"
                            onClick={() => {
                              setAvailableLabels(prev => prev.filter((_, i) => i !== index));
                            }}
                            title="Remove this label from available labels"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label>Label text:</label>
                  <input
                    type="text"
                    value={labelText}
                    onChange={(e) => setLabelText(e.target.value)}
                    placeholder="Enter label name"
                    maxLength="20"
                  />
                </div>
                <div className="form-group">
                  <label>Label color:</label>
                  <div className="color-picker-options">
                    <div className="color-grid">
                      {['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#374151', '#1f2937', '#111827'].map(color => (
                      <button
                          key={color}
                          className={`color-option ${selectedColor === color ? 'selected' : ''}`}
                          style={{ backgroundColor: color }}
                          onClick={() => setSelectedColor(color)}
                        />
                    ))}
                  </div>
                    <div className="custom-color-input">
                  <input
                    type="color"
                        value={selectedColor}
                        onChange={(e) => setSelectedColor(e.target.value)}
                  />
                </div>
                  </div>
                </div>
              </div>
              <div className="modal-actions">
                <button className="modal-cancel-btn" onClick={() => setShowLabelModal(false)}>
                  Cancel
                </button>
                <button
                  className="modal-submit-btn"
                  onClick={addLabelToTask}
                  disabled={!labelText.trim()}
                >
                  Add Label
                      </button>
              </div>
            </div>
                  </div>
                )}
              </div>
        )}

        {/* Unified Creation Modal */}
        {showCreationModal && (
          <div className="modal-backdrop" onClick={() => setShowCreationModal(false)}>
            <div className="modal creation-modal" onClick={(e) => e.stopPropagation()}>
              <h3>
                {creationModalTab === 'board' && '📋 Create New Board'}
                {creationModalTab === 'project' && '📁 Create New Project'}
                {creationModalTab === 'column' && '🏗️ Add New Column'}
              </h3>

              <div className="creation-form">
                <div className="form-group">
                  <label>
                    {creationModalTab === 'board' && 'Board Name:'}
                    {creationModalTab === 'project' && 'Project Name:'}
                    {creationModalTab === 'column' && 'Column Name:'}
                  </label>
                <input
                  type="text"
                    value={creationInput}
                    onChange={(e) => setCreationInput(e.target.value)}
                    placeholder={
                      creationModalTab === 'board' ? 'Enter board name...' :
                      creationModalTab === 'project' ? 'Enter project name...' :
                      'Enter column name...'
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        createItem();
                      } else if (e.key === 'Escape') {
                        setShowCreationModal(false);
                      }
                    }}
                    autoFocus
                  />
                </div>

                {creationModalTab === 'board' && (
                  <div className="creation-info">
                    <p>📝 <strong>New boards include:</strong></p>
                    <ul>
                      <li>• To Do column</li>
                      <li>• Doing column</li>
                      <li>• Done column</li>
                    </ul>
              </div>
                )}
            </div>

              <div className="modal-actions">
                <button className="modal-cancel-btn" onClick={() => setShowCreationModal(false)}>
                  Cancel
                </button>
                <button
                  className="modal-submit-btn"
                  onClick={createItem}
                  disabled={!creationInput.trim()}
                >
                  {creationModalTab === 'board' && 'Create Board'}
                  {creationModalTab === 'project' && 'Create Project'}
                  {creationModalTab === 'column' && 'Add Column'}
                </button>
              </div>
          </div>
        </div>
      )}

      {/* Board Rename Modal */}
      {showRenameModal && boardToRename && (
        <div className="modal-backdrop" onClick={() => setShowRenameModal(false)}>
          <div className="modal creation-modal" onClick={(e) => e.stopPropagation()}>
            <h3>📋 Rename Board</h3>

            <div className="creation-form">
              <div className="form-group">
                <label>Board Name:</label>
                <input
                  type="text"
                  value={renameInput}
                  onChange={(e) => setRenameInput(e.target.value)}
                  placeholder="Enter new board name..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      confirmRenameBoard();
                    } else if (e.key === 'Escape') {
                      setShowRenameModal(false);
                    }
                  }}
                  autoFocus
                />
              </div>
            </div>

            <div className="modal-actions">
              <button className="modal-cancel-btn" onClick={() => setShowRenameModal(false)}>
                Cancel
              </button>
              <button
                className="modal-submit-btn"
                onClick={confirmRenameBoard}
                disabled={!renameInput.trim() || renameInput.trim() === boardToRename.title}
              >
                Rename Board
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATS PAGE */}
      {currentPage === 'stats' && (
        <div className="page stats-page">
          <div className="stats-header">
            <h1>📊 Statistics</h1>

            {/* Time Period and Filters */}
            <div className="stats-controls">
              <div className="time-period-section">
                <label>Time Period:</label>
                <select
                  value={statsDateFilter}
                  onChange={(e) => setStatsDateFilter(e.target.value)}
                  className="time-period-select"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                  <option value="custom">Custom Range</option>
                  <option value="all">All Time</option>
                </select>

                {statsDateFilter === 'custom' && (
                  <div className="custom-date-range">
              <input
                type="date"
                      value={customDateRange.start || ''}
                      onChange={(e) => setCustomDateRange(prev => ({ ...prev, start: e.target.value }))}
                      placeholder="Start date"
                    />
                    <span>to</span>
              <input
                type="date"
                      value={customDateRange.end || ''}
                      onChange={(e) => setCustomDateRange(prev => ({ ...prev, end: e.target.value }))}
                      placeholder="End date"
              />
            </div>
            )}
          </div>

              <div className="filters-section">
                <div className="filter-group">
                  <label>Project:</label>
                  <select
                    value={statsProjectFilter}
                    onChange={(e) => setStatsProjectFilter(e.target.value)}
                    className="project-filter-select"
                  >
                    <option value="all">All Projects</option>
                    <option value="no-project">No Project</option>
                    {projects.map(project => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

            <button
                  className="clear-filters-btn"
                  onClick={clearStatsFilters}
                  title="Clear all filters"
                >
                  🧹 Clear Filters
            </button>
              </div>
            </div>
          </div>

          <div className="stats-tabs">
          <button
              className={`stats-tab ${activeStatsTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveStatsTab('overview')}
          >
              Overview
          </button>
          <button
              className={`stats-tab ${activeStatsTab === 'productivity' ? 'active' : ''}`}
              onClick={() => setActiveStatsTab('productivity')}
          >
              Productivity
          </button>
          <button
              className={`stats-tab ${activeStatsTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveStatsTab('analytics')}
            >
              Analytics
          </button>
          <button
              className={`stats-tab ${activeStatsTab === 'sessions' ? 'active' : ''}`}
              onClick={() => setActiveStatsTab('sessions')}
            >
              Sessions
          </button>
          <button
              className={`stats-tab ${activeStatsTab === 'streaks' ? 'active' : ''}`}
              onClick={() => setActiveStatsTab('streaks')}
            >
              Streaks
          </button>
        </div>

          <div className="tab-content">
            {activeStatsTab === 'overview' && (
              <div className="overview-tab">
                <div className="stats-grid">
                  <div className="stats-section">
                    <h2>Total Time Tracked</h2>
                    <div className="stat-value">{formatTime(statsSummary.totalTime * 1000)}</div>
                    <div className="stat-subtitle">Across {statsSummary.totalSessions} sessions</div>
                  </div>

                  <div className="stats-section">
                    <h2>Average Session</h2>
                    <div className="stat-value">{formatTime(Math.floor(statsSummary.averageSession) * 1000)}</div>
                    <div className="stat-subtitle">Per session</div>
                  </div>

                  <div className="stats-section">
                    <h2>XP Earned</h2>
                    <div className="stat-value">{statsSummary.totalXp}</div>
                    <div className="stat-subtitle">Total experience points</div>
                </div>

                  <div className="stats-section">
                    <h2>Coins Collected</h2>
                    <div className="stat-value">{statsSummary.totalCoins}</div>
                    <div className="stat-subtitle">From focused work</div>
                </div>

                  <div className="stats-section">
                    <h2>Most Productive Day</h2>
                    <div className="stat-value">{statsSummary.mostProductiveDay.day}</div>
                    <div className="stat-subtitle">{statsSummary.mostProductiveDay.minutes.toFixed(1)} minutes</div>
              </div>

                  <div className="stats-section">
                    <h2>Current Level</h2>
                    <div className="stat-value">{level}</div>
                    <div className="stat-subtitle">XP: {xp} / {getTotalXpForLevel(level + 1)}</div>
            </div>
          </div>
        </div>
      )}

            {activeStatsTab === 'productivity' && (
              <div className="productivity-tab">
                {renderProductivityChart()}

                <div className="productivity-insights">
                  <h3>Productivity Insights</h3>
                  <div className="insights-grid">
                    <div className="insight-card">
                      <h4>Daily Average</h4>
                      <div className="insight-value">
                        {getProductivityData().reduce((sum, day) => sum + day.minutes, 0) / 7} min/day
            </div>
            </div>
                    <div className="insight-card">
                      <h4>Peak Performance</h4>
                      <div className="insight-value">
                        {Math.max(...getProductivityData().map(d => d.minutes)).toFixed(1)} min
          </div>
                    </div>
                    <div className="insight-card">
                      <h4>Consistency Score</h4>
                      <div className="insight-value">
                        {Math.round((getProductivityData().filter(d => d.minutes > 0).length / 7) * 100)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStatsTab === 'analytics' && (
              <div className="analytics-tab">
                <div className="analytics-section">
                  <h3>Project Breakdown</h3>
                  <div className="project-analytics">
                    {statsSummary.projectBreakdown.map((project) => (
                      <div key={project.projectId} className="project-stat">
                        <div className="project-name">{project.projectName}</div>
                        <div className="project-metrics">
                          <span>{project.sessions} sessions</span>
                          <span>{formatTime(project.time * 1000)}</span>
                          <span>{project.xp} XP</span>
                  </div>
                        <div className="project-bar">
                          <div
                            className="project-fill"
                            style={{
                              width: `${(project.time / Math.max(...statsSummary.projectBreakdown.map(p => p.time))) * 100}%`
                            }}
                          ></div>
                </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="analytics-section">
                  <h3>Performance Trends</h3>
                  <div className="trend-metrics">
                    <div className="metric">
                      <span className="metric-label">Weekly Growth</span>
                      <span className="metric-value">
                        {getProductivityData().length >= 7 ?
                          `${(((getProductivityData()[6].minutes - getProductivityData()[0].minutes) / Math.max(getProductivityData()[0].minutes, 1)) * 100).toFixed(1)}%` :
                          'N/A'
                        }
                      </span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Best Streak</span>
                      <span className="metric-value">
                        {getProductivityData().filter(d => d.minutes > 0).length} days
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStatsTab === 'sessions' && (
              <div className="sessions-tab">
                <div className="session-summary">
                  <div className="session-header">
                  <h3>Session History ({filteredSessions.length} sessions)</h3>
                    {filteredSessions.length > 0 && (
                      <button
                        className="delete-all-sessions-btn"
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete all ${filteredSessions.length} sessions? This action cannot be undone.`)) {
                            setSessions([]);
                          }
                        }}
                        title="Delete all sessions"
                      >
                        🗑️ Delete All
                      </button>
                    )}
                  </div>
                  <div className="session-list">
                    {filteredSessions.length === 0 ? (
                      <div className="no-sessions">
                        <p>No sessions found for the selected filters.</p>
                        <p>Try adjusting your date range or project filter.</p>
            </div>
                    ) : (
                      filteredSessions.slice(0, 20).map((session) => {
                        const project = projects.find(p => p.id === session.projectId);
                        const sessionDate = new Date(session.startTime).toLocaleDateString();
                        const sessionTime = new Date(session.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

                    return (
                          <div key={session.id} className="session-item">
                            <button
                              className="delete-session-btn"
                              onClick={() => {
                                if (window.confirm('Are you sure you want to delete this session?')) {
                                  setSessions(prev => prev.filter(s => s.id !== session.id));
                                }
                              }}
                              title="Delete this session"
                            >
                              ✕
                            </button>
                            <div className="session-info">
                              <div className="session-time">
                                {sessionDate} at {sessionTime}
                        </div>
                              <div className="session-duration">
                                Duration: {formatTime(session.durationSec * 1000)}
                              </div>
                              {session.description && (
                          <div className="session-description">
                                  {session.description}
                          </div>
                        )}
                              {project && (
                                <div className="session-project">
                                  Project: {project.name}
                                </div>
                              )}
                            </div>
                            <div className="session-earnings">
                              <span className="xp-earned">+{session.xpEarned} XP</span>
                              <span className="coins-earned">+{session.coinsEarned} coins</span>
                        </div>
                      </div>
                    );
                  })
                )}
                  </div>
                </div>
              </div>
            )}

            {activeStatsTab === 'streaks' && (
              <div className="streaks-tab">
                <div className="streaks-header">
                  <h3>🔥 Streak Statistics</h3>
                  <p>Track your consistency and build habits with streaks!</p>
                </div>

                <div className="streaks-grid">
                  <div className="streak-card current-streak">
                    <div className="streak-icon">🔥</div>
                    <div className="streak-info">
                      <h4>Current Daily Streak</h4>
                      <div className="streak-value">{currentStreak}</div>
                      <p className="streak-description">
                        {currentStreak === 0 ? 'Start your streak today!' :
                         currentStreak === 1 ? 'Great start! Keep it up!' :
                         `Keep going! You're on fire!`}
                      </p>
                    </div>
                  </div>

                  <div className="streak-card longest-streak">
                    <div className="streak-icon">🏆</div>
                    <div className="streak-info">
                      <h4>Longest Daily Streak</h4>
                      <div className="streak-value">{longestStreak}</div>
                      <p className="streak-description">
                        {longestStreak === 0 ? 'Your best streak yet!' :
                         `Your personal best! Aim to beat it!`}
                      </p>
                    </div>
                  </div>

                  <div className="streak-card weekly-streak">
                    <div className="streak-icon">📅</div>
                    <div className="streak-info">
                      <h4>Weekly Activity</h4>
                      <div className="streak-value">{weeklyStreak > 0 ? 'Active' : 'Inactive'}</div>
                      <p className="streak-description">
                        {weeklyStreak > 0 ? 'You\'ve been active this week!' :
                         'No activity this week yet.'}
                      </p>
                    </div>
                  </div>

                  <div className="streak-card task-streak">
                    <div className="streak-icon">✅</div>
                    <div className="streak-info">
                      <h4>Task Completion Streak</h4>
                      <div className="streak-value">{taskCompletionStreak}</div>
                      <p className="streak-description">
                        {taskCompletionStreak === 0 ? 'Complete tasks to build your streak!' :
                         `Days of consistent task completion!`}
                      </p>
                    </div>
                  </div>

                  <div className="streak-card freeze-streak">
                    <div className="streak-icon">🧊</div>
                    <div className="streak-info">
                      <h4>Freeze Protection</h4>
                      <div className="streak-value">{freezes}/5</div>
                      <p className="streak-description">
                        {freezes === 0 ? 'Earn freezes every 5 active days!' :
                         `Protects your streak from breaking!`}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="active-days-section">
                  <div className="active-days-header">
                    <h4>📅 Active Days</h4>
                    <div className="period-selector">
                      <button
                        className={`period-btn ${activeDaysPeriod === 7 ? 'active' : ''}`}
                        onClick={() => setActiveDaysPeriod(7)}
                      >
                        7 Days
                      </button>
                      <button
                        className={`period-btn ${activeDaysPeriod === 15 ? 'active' : ''}`}
                        onClick={() => setActiveDaysPeriod(15)}
                      >
                        15 Days
                      </button>
                      <button
                        className={`period-btn ${activeDaysPeriod === 30 ? 'active' : ''}`}
                        onClick={() => setActiveDaysPeriod(30)}
                      >
                        30 Days
                      </button>
                    </div>
                  </div>

                  <div className="active-days-calendar">
                    {getActiveDaysData().map((day, index) => (
                      <div
                        key={day.dateString}
                        className={`calendar-day ${day.isActive ? 'active' : 'inactive'} ${day.isToday ? 'today' : ''}`}
                        title={`${day.dayName}, ${day.dateString}${day.isActive ? ' - Active' : ' - No activity'}`}
                      >
                        <div className="day-name">{day.dayName}</div>
                        <div className="day-number">{day.dayNumber}</div>
                        {day.isActive && <div className="activity-indicator">✓</div>}
                      </div>
                    ))}
                  </div>

                  <div className="active-days-stats">
                    <div className="stat-item">
                      <span className="stat-label">Active Days:</span>
                      <span className="stat-value">{getActiveDaysData().filter(d => d.isActive).length} / {activeDaysPeriod}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-label">Activity Rate:</span>
                      <span className="stat-value">{Math.round((getActiveDaysData().filter(d => d.isActive).length / activeDaysPeriod) * 100)}%</span>
                    </div>
                  </div>
                </div>

                <div className="streaks-tips">
                  <h4>💡 Streak Tips</h4>
                  <ul>
                    <li><strong>Daily Streak:</strong> Use the app every day to build your streak</li>
                    <li><strong>Weekly Activity:</strong> Shows if you've been active this week</li>
                    <li><strong>Task Completion:</strong> Complete tasks daily to build this streak</li>
                    <li><strong>Freeze Protection:</strong> Earn 2 freezes every 5 active days (max 5)</li>
                    <li><strong>Auto-Protection:</strong> Freezes automatically save streaks ≥3 days when you miss a day</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SHOP PAGE */}
      {currentPage === 'shop' && (
        <div className="page shop-page">
          <h1>🛒 Store</h1>
          <p>Build your own rewards catalog. Create items you can purchase later with your coins or gems.</p>

          <button
            className="add-shop-item-main-btn"
            onClick={() => setShowAddShopItemModal(true)}
          >
            ➕ Add Item
          </button>

          {shopFeedback && (
            <div className={`shop-feedback ${shopFeedback.type}`}>
              {shopFeedback.text}
            </div>
          )}

          <div className="shop-items-grid">
            {shopItems.map((item) => (
              <div key={item.id} className="shop-item-card">
                  <div className="shop-item-icon">{item.icon}</div>
                  <h3>{item.name}</h3>
                <p>{item.description}</p>
                <div className="shop-item-price">
                  {item.price} {item.currency === 'coins' ? '🪙' : '💎'}
                </div>
                <div className="shop-item-actions">
                  <button
                    className="shop-item-edit-btn"
                    onClick={() => editShopItem(item)}
                    title="Edit item"
                  >
                    ✏️
                  </button>
                  <button
                    className="shop-item-remove-btn"
                    onClick={() => removeShopItem(item.id)}
                    title="Remove item"
                  >
                    🗑️
                  </button>
                </div>
                {item.type === 'lootbox' ? (
                    <button
                    className="shop-item-purchase-btn lootbox-btn"
                    onClick={() => openLootBox(item)}
                  >
                    Open Loot Box
                    </button>
                ) : (
                  <button
                    className="shop-item-purchase-btn"
                    onClick={() => purchaseItem(item)}
                  >
                    Purchase
                  </button>
                )}
                  </div>
            ))}
                </div>
        </div>
      )}

      {currentPage === 'quests' && <GamePage />}

      {/* SETTINGS PAGE */}
      {currentPage === 'settings' && (
        <div className="page settings-page">
          <h1>⚙️ Settings</h1>

          <div className="settings-container">
            <div className="settings-section">
              <h2>User Settings</h2>
              <div className="setting-item">
                <label>Username:</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your name"
                  />
              </div>
            </div>

            <div className="settings-section">
              <h2>🎯 Goals</h2>

              {/* Goals Tabs */}
              <div className="goals-tabs">
                <button
                  className={`goals-tab ${activeGoalsTab === 'daily' ? 'active' : ''}`}
                  onClick={() => setActiveGoalsTab('daily')}
                >
                  Daily
                </button>
                <button
                  className={`goals-tab ${activeGoalsTab === 'weekly' ? 'active' : ''}`}
                  onClick={() => setActiveGoalsTab('weekly')}
                >
                  Weekly
                </button>
              </div>

              {/* Daily Goals Tab Content */}
              {activeGoalsTab === 'daily' && (
                <div className="goals-tab-content">
                  <div className="setting-item">
                    <label>Enable daily goals:</label>
                    <input
                      type="checkbox"
                      checked={dailyGoalsEnabled}
                      onChange={(e) => setDailyGoalsEnabled(e.target.checked)}
                    />
                    <span className="setting-hint">Track daily progress and get reminders</span>
                  </div>
                  {dailyGoalsEnabled && (
                    <>
                      <div className="setting-item">
                        <label>Daily target:</label>
                        <input
                          type="number"
                          min="1"
                          value={dailyGoal}
                          onChange={(e) => setDailyGoal(Math.max(1, parseInt(e.target.value) || 1))}
                        />
                        <select
                          value={dailyGoalType}
                          onChange={(e) => setDailyGoalType(e.target.value)}
                        >
                          <option value="xp">XP</option>
                          <option value="coins">Coins</option>
                          <option value="time">Time</option>
                        </select>
                        {dailyGoalType === 'time' && (
                          <select
                            value={dailyGoalTimeUnit}
                            onChange={(e) => setDailyGoalTimeUnit(e.target.value)}
                            style={{ marginLeft: '8px' }}
                          >
                            <option value="mins">Minutes</option>
                            <option value="hours">Hours</option>
                          </select>
                        )}
                      </div>
                      <div className="setting-item">
                        <label>Current progress:</label>
                        <span className="info-text">
                          {dailyGoalType === 'xp' && 'Track total XP earned today'}
                          {dailyGoalType === 'coins' && 'Track total coins earned today'}
                          {dailyGoalType === 'time' && `Track total time spent today (${dailyGoalTimeUnit})`}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Weekly Goals Tab Content */}
              {activeGoalsTab === 'weekly' && (
                <div className="goals-tab-content">
                  <div className="setting-item">
                    <label>Enable weekly goals:</label>
                    <input
                      type="checkbox"
                      checked={weeklyGoalsEnabled}
                      onChange={(e) => setWeeklyGoalsEnabled(e.target.checked)}
                    />
                    <span className="setting-hint">Track weekly progress and achievements</span>
                  </div>
                  {weeklyGoalsEnabled && (
                    <>
                      <div className="setting-item">
                        <label>Weekly target:</label>
                        <input
                          type="number"
                          min="1"
                          value={weeklyGoal}
                          onChange={(e) => setWeeklyGoal(Math.max(1, parseInt(e.target.value) || 1))}
                        />
                        <select
                          value={weeklyGoalType}
                          onChange={(e) => setWeeklyGoalType(e.target.value)}
                        >
                          <option value="xp">XP</option>
                          <option value="coins">Coins</option>
                        </select>
                      </div>
                      <div className="setting-item">
                        <label>Current progress:</label>
                        <span className="info-text">
                          {weeklyGoalType === 'xp' ? 'Track total XP earned this week' : 'Track total coins earned this week'}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="settings-section">
              <h2>⚡ XP Settings</h2>
              <div className="setting-item">
                <label>Base XP per minute:</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={xpPerMinute}
                  onChange={(e) => setXpPerMinute(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                />
                <span className="setting-hint">XP earned per minute of focused work</span>
              </div>
              <div className="setting-item">
                <label>Level progression:</label>
                <span className="info-text">XP needed = level × 100</span>
              </div>
              <div className="setting-item">
                <label>XP Multipliers:</label>
                <div className="multiplier-settings">
                  <div className="multiplier-item">
                    <span>Task completion:</span>
                    <input
                      type="number"
                      min="1.0"
                      max="5.0"
                      step="0.1"
                      value={xpTaskCompletion}
                      onChange={(e) => setXpTaskCompletion(Math.max(1.0, Math.min(5.0, parseFloat(e.target.value) || 1.0)))}
                    />
                    <span className="multiplier-label">× bonus</span>
                  </div>
                  <div className="multiplier-item">
                    <span>Daily streak:</span>
                    <input
                      type="number"
                      min="1.0"
                      max="3.0"
                      step="0.1"
                      value={xpDailyStreak}
                      onChange={(e) => setXpDailyStreak(Math.max(1.0, Math.min(3.0, parseFloat(e.target.value) || 1.0)))}
                    />
                    <span className="multiplier-label">× bonus</span>
                  </div>
                  <div className="multiplier-item">
                    <span>Project completion:</span>
                    <input
                      type="number"
                      min="1.0"
                      max="5.0"
                      step="0.1"
                      value={xpProjectCompletion}
                      onChange={(e) => setXpProjectCompletion(Math.max(1.0, Math.min(5.0, parseFloat(e.target.value) || 1.0)))}
                    />
                    <span className="multiplier-label">× bonus</span>
                  </div>
                </div>
              </div>
              <div className="setting-item">
                <label>Achievement thresholds:</label>
                <div className="achievement-settings">
                  <div className="achievement-item">
                    <span>Focus Master:</span>
                    <input
                      type="number"
                      min="100"
                      max="2000"
                      value={xpFocusMasterThreshold}
                      onChange={(e) => setXpFocusMasterThreshold(Math.max(100, Math.min(2000, parseInt(e.target.value) || 100)))}
                    />
                    <span className="achievement-label">+ XP in one session</span>
                  </div>
                  <div className="achievement-item">
                    <span>Productivity Champion:</span>
                    <input
                      type="number"
                      min="500"
                      max="5000"
                      value={xpProductivityChampionThreshold}
                      onChange={(e) => setXpProductivityChampionThreshold(Math.max(500, Math.min(5000, parseInt(e.target.value) || 500)))}
                    />
                    <span className="achievement-label">+ weekly XP</span>
                  </div>
                  <div className="achievement-item">
                    <span>Consistency King:</span>
                    <input
                      type="number"
                      min="3"
                      max="30"
                      value={xpConsistencyKingStreak}
                      onChange={(e) => setXpConsistencyKingStreak(Math.max(3, Math.min(30, parseInt(e.target.value) || 3)))}
                    />
                    <span className="achievement-label">-day streak</span>
                  </div>
                </div>
              </div>
              <div className="setting-actions">
                <button
                  className="reset-btn"
                  onClick={() => setXpPerMinute(1)}
                >
                  Reset XP Rate
                </button>
                <button
                  className="reset-btn"
                  onClick={() => {
                    setXpTaskCompletion(1.5);
                    setXpDailyStreak(1.2);
                    setXpProjectCompletion(2.0);
                    setXpFocusMasterThreshold(500);
                    setXpProductivityChampionThreshold(1000);
                    setXpConsistencyKingStreak(7);
                  }}
                >
                  Reset XP Multipliers
                </button>
              </div>
            </div>

            <div className="settings-section">
              <h2>🪙 Coin Settings</h2>
              <div className="setting-item">
                <label>Base coins per minute:</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={coinsPerMinute}
                  onChange={(e) => setCoinsPerMinute(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                />
                <span className="setting-hint">Coins earned per minute of focused work</span>
              </div>
              <div className="setting-item">
                <label>Gem exchange rate:</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={gemsPerCoinExchange}
                  onChange={(e) => setGemsPerCoinExchange(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                />
                <span className="setting-hint">Coins needed to buy 1 gem (click gem icon in header to purchase)</span>
              </div>
              <div className="setting-item">
                <label>Coin bonuses:</label>
                <div className="bonus-settings">
                  <div className="bonus-item">
                    <span>Task completion:</span>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={coinTaskCompletion}
                      onChange={(e) => setCoinTaskCompletion(Math.max(0, Math.min(50, parseInt(e.target.value) || 0)))}
                    />
                    <span className="bonus-label">coins</span>
                  </div>
                  <div className="bonus-item">
                    <span>Session milestone:</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={coinSessionMilestone}
                      onChange={(e) => setCoinSessionMilestone(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))}
                    />
                    <span className="bonus-label">coins every 30 min</span>
                  </div>
                  <div className="bonus-item">
                    <span>Daily login:</span>
                    <input
                      type="number"
                      min="0"
                      max="20"
                      value={coinDailyLogin}
                      onChange={(e) => setCoinDailyLogin(Math.max(0, Math.min(20, parseInt(e.target.value) || 0)))}
                    />
                    <span className="bonus-label">coins</span>
                  </div>
                  <div className="bonus-item">
                    <span>Weekly goal achieved:</span>
                    <input
                      type="number"
                      min="0"
                      max="200"
                      value={coinWeeklyGoal}
                      onChange={(e) => setCoinWeeklyGoal(Math.max(0, Math.min(200, parseInt(e.target.value) || 0)))}
                    />
                    <span className="bonus-label">coins</span>
                  </div>
                </div>
              </div>
              <div className="setting-item">
                <label>Coin multipliers:</label>
                <div className="multiplier-settings">
                  <div className="multiplier-item">
                    <span>Weekend sessions:</span>
                    <input
                      type="number"
                      min="1.0"
                      max="3.0"
                      step="0.1"
                      value={coinWeekendMultiplier}
                      onChange={(e) => setCoinWeekendMultiplier(Math.max(1.0, Math.min(3.0, parseFloat(e.target.value) || 1.0)))}
                    />
                    <span className="multiplier-label">× bonus</span>
                  </div>
                  <div className="multiplier-item">
                    <span>Evening sessions (6-10 PM):</span>
                    <input
                      type="number"
                      min="1.0"
                      max="3.0"
                      step="0.1"
                      value={coinEveningMultiplier}
                      onChange={(e) => setCoinEveningMultiplier(Math.max(1.0, Math.min(3.0, parseFloat(e.target.value) || 1.0)))}
                    />
                    <span className="multiplier-label">× bonus</span>
                  </div>
                  <div className="multiplier-item">
                    <span>Long sessions (2+ hours):</span>
                    <input
                      type="number"
                      min="1.0"
                      max="3.0"
                      step="0.1"
                      value={coinLongSessionMultiplier}
                      onChange={(e) => setCoinLongSessionMultiplier(Math.max(1.0, Math.min(3.0, parseFloat(e.target.value) || 1.0)))}
                    />
                    <span className="multiplier-label">× bonus</span>
                  </div>
                </div>
              </div>
              <div className="setting-item">
                <label>Shop discounts:</label>
                <div className="discount-settings">
                  <div className="discount-item">
                    <input
                      type="number"
                      min="100"
                      max="2000"
                      value={shopDiscountTier1}
                      onChange={(e) => setShopDiscountTier1(Math.max(100, Math.min(2000, parseInt(e.target.value) || 100)))}
                    />
                    <span>+ coins:</span>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={shopDiscountTier1Percent}
                      onChange={(e) => setShopDiscountTier1Percent(Math.max(0, Math.min(50, parseInt(e.target.value) || 0)))}
                    />
                    <span className="discount-label">% off</span>
                  </div>
                  <div className="discount-item">
                    <input
                      type="number"
                      min="500"
                      max="5000"
                      value={shopDiscountTier2}
                      onChange={(e) => setShopDiscountTier2(Math.max(500, Math.min(5000, parseInt(e.target.value) || 500)))}
                    />
                    <span>+ coins:</span>
                    <input
                      type="number"
                      min="0"
                      max="70"
                      value={shopDiscountTier2Percent}
                      onChange={(e) => setShopDiscountTier2Percent(Math.max(0, Math.min(70, parseInt(e.target.value) || 0)))}
                    />
                    <span className="discount-label">% off</span>
                  </div>
                  <div className="discount-item">
                    <input
                      type="number"
                      min="1000"
                      max="10000"
                      value={shopDiscountTier3}
                      onChange={(e) => setShopDiscountTier3(Math.max(1000, Math.min(10000, parseInt(e.target.value) || 1000)))}
                    />
                    <span>+ coins:</span>
                    <input
                      type="number"
                      min="0"
                      max="90"
                      value={shopDiscountTier3Percent}
                      onChange={(e) => setShopDiscountTier3Percent(Math.max(0, Math.min(90, parseInt(e.target.value) || 0)))}
                    />
                    <span className="discount-label">% off</span>
                  </div>
                </div>
              </div>
              <div className="setting-actions">
                <button
                  className="reset-btn"
                  onClick={() => setCoinsPerMinute(2)}
                >
                  Reset Coin Rate
                </button>
                <button
                  className="reset-btn"
                  onClick={() => {
                    setCoinTaskCompletion(5);
                    setCoinSessionMilestone(10);
                    setCoinDailyLogin(2);
                    setCoinWeeklyGoal(50);
                    setCoinWeekendMultiplier(1.5);
                    setCoinEveningMultiplier(1.3);
                    setCoinLongSessionMultiplier(1.2);
                    setShopDiscountTier1(500);
                    setShopDiscountTier1Percent(10);
                    setShopDiscountTier2(1000);
                    setShopDiscountTier2Percent(20);
                    setShopDiscountTier3(2000);
                    setShopDiscountTier3Percent(30);
                  }}
                >
                  Reset Coin System
                </button>
              </div>
            </div>


            <div className="settings-section">
              <h2>🔧 Reset</h2>
              <div className="setting-item">
                <label>Reset Application:</label>
                <span className="info-text">
                  Permanently delete all data and restore the app to its initial clean state
                </span>
              </div>
              <div className="setting-item">
                    <button
                  className="settings-btn"
                  onClick={resetAllData}
                  title="Reset all app data (irreversible)"
                >
                  🔄 Reset All Data
                    </button>
                  </div>
                </div>
          </div>
        </div>
      )}

      {/* SESSION SUMMARY MODAL */}
      {showSessionSummary && lastSessionData && (
        <div className="modal-backdrop" onClick={closeSessionSummary}>
          <div className="modal session-summary-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>🎯 Session Complete!</h2>
              <button className="modal-close" onClick={closeSessionSummary}>×</button>
            </div>

            <div className="session-summary-content">
              <div className="summary-item">
                <span className="summary-label">⏱️ Session Time:</span>
                <span className="summary-value">{formatDuration(lastSessionData.durationSec)}</span>
              </div>

              <div className="summary-item">
                <span className="summary-label">⚡ XP Earned:</span>
                <span className="summary-value xp-value">+{lastSessionData.xpEarned}</span>
              </div>

              <div className="summary-item">
                <span className="summary-label">🪙 Coins Earned:</span>
                <span className="summary-value coin-value">+{lastSessionData.coinsEarned}</span>
              </div>

              {/* Task Movements Section */}
              {lastSessionData.taskMovements && lastSessionData.taskMovements.length > 0 && (
                <div className="task-movements-section">
                  <div className="summary-item task-movements-header">
                    <span className="summary-label">📋 Task Activity:</span>
                  </div>

                  <div className="task-movements-list">
                    {lastSessionData.taskMovements.map((movement, index) => (
                      <div key={index} className="task-movement-item">
                        {movement.type === 'added' ? (
                          <span className="movement-text">
                            ➕ Added "{movement.taskText}" to {movement.toColumn}
                          </span>
                        ) : (
                          <span className="movement-text">
                            ➡️ Moved "{movement.taskText}" from {movement.fromColumn} to {movement.toColumn}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={closeSessionSummary}>
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD SHOP ITEM MODAL */}
      {showAddShopItemModal && (
        <div className="modal-backdrop" onClick={() => setShowAddShopItemModal(false)}>
          <div className="modal add-shop-item-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingShopItem ? 'Edit Shop Item' : 'Create New Shop Item'}</h2>
            
            {/* Tab Navigation */}
            <div className="shop-modal-tabs">
              <button
                className={`shop-modal-tab ${shopItemModalTab === 'normal' ? 'active' : ''}`}
                onClick={() => setShopItemModalTab('normal')}
              >
                Normal Item
              </button>
              <button
                className={`shop-modal-tab ${shopItemModalTab === 'lootbox' ? 'active' : ''}`}
                onClick={() => setShopItemModalTab('lootbox')}
              >
                Loot Box
              </button>
            </div>

            {/* Normal Item Tab Content */}
            {shopItemModalTab === 'normal' && (
              <div className="normal-item-form">
            <div className="modal-section">
              <label>Select Icon</label>
              <div className="emoji-picker">
                    {['🎁', '☕', '🍕', '🎮', '📚', '🎵', '🎬', '🏃', '💻', '🎨'].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className={`emoji-btn ${newShopItemIcon === emoji ? 'selected' : ''}`}
                    onClick={() => setNewShopItemIcon(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="modal-section">
              <label htmlFor="shop-modal-name">Item Name</label>
              <input
                id="shop-modal-name"
                type="text"
                placeholder="e.g. 30-minute break"
                value={newShopItemName}
                onChange={(e) => setNewShopItemName(e.target.value)}
              />
            </div>

            <div className="modal-section">
              <label htmlFor="shop-modal-description">Description (optional)</label>
              <textarea
                id="shop-modal-description"
                placeholder="Describe what this reward means for you"
                value={newShopItemDescription}
                onChange={(e) => setNewShopItemDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div className="modal-row">
              <div className="modal-section">
                <label htmlFor="shop-modal-price">Price</label>
                <input
                  id="shop-modal-price"
                  type="number"
                  min="1"
                  placeholder="100"
                  value={newShopItemPrice}
                  onChange={(e) => setNewShopItemPrice(e.target.value)}
                />
              </div>
              <div className="modal-section">
                <label htmlFor="shop-modal-currency">Currency</label>
                <select
                  id="shop-modal-currency"
                  value={newShopItemCurrency}
                  onChange={(e) => setNewShopItemCurrency(e.target.value)}
                >
                  <option value="coins">Coins</option>
                  <option value="gems">Gems</option>
                </select>
              </div>
          </div>
        </div>
      )}

            {/* Loot Box Tab Content */}
            {shopItemModalTab === 'lootbox' && (
              <div className="loot-box-form">
                <div className="modal-section">
                  <label htmlFor="lootbox-name">Loot Box Name</label>
                  <input
                    id="lootbox-name"
                    type="text"
                    placeholder="e.g. Daily Treasure Box"
                    value={lootBoxName}
                    onChange={(e) => setLootBoxName(e.target.value)}
                  />
            </div>

                <div className="modal-section">
                  <label htmlFor="lootbox-description">Description (optional)</label>
                  <textarea
                    id="lootbox-description"
                    placeholder="Describe what this loot box contains"
                    value={lootBoxDescription}
                    onChange={(e) => setLootBoxDescription(e.target.value)}
                    rows={2}
                  />
              </div>

                <div className="modal-row">
                  <div className="modal-section">
                    <label htmlFor="lootbox-price">Price</label>
                  <input
                      id="lootbox-price"
                    type="number"
                    min="1"
                      placeholder="100"
                      value={lootBoxPrice}
                      onChange={(e) => setLootBoxPrice(e.target.value)}
                    />
                </div>
                  <div className="modal-section">
                    <label htmlFor="lootbox-currency">Currency</label>
                  <select
                      id="lootbox-currency"
                      value={lootBoxCurrency}
                      onChange={(e) => setLootBoxCurrency(e.target.value)}
                    >
                    <option value="coins">Coins</option>
                      <option value="gems">Gems</option>
                  </select>
                </div>
                </div>

                <div className="modal-section">
                  <label>Loot Box Items <button type="button" onClick={addLootBoxItem} className="add-loot-item-btn">+</button></label>
                  <div className="loot-items-list">
                    {lootBoxItems.map((item, index) => (
                      <div key={item.id} className="loot-item-row">
                    <input
                          type="text"
                          placeholder={`Item ${index + 1} name`}
                          value={item.name}
                          onChange={(e) => updateLootBoxItem(item.id, 'name', e.target.value)}
                          className="loot-item-name"
                        />
                  <input
                    type="number"
                          placeholder="Weight"
                    min="1"
                          value={item.weight}
                          onChange={(e) => updateLootBoxItem(item.id, 'weight', parseInt(e.target.value) || 1)}
                          className="loot-item-weight"
                        />
                    <input
                          type="text"
                          placeholder="Icon"
                          value={item.icon}
                          onChange={(e) => updateLootBoxItem(item.id, 'icon', e.target.value)}
                          className="loot-item-icon"
                          maxLength="2"
                        />
                        {lootBoxItems.length > 1 && (
                <button
                            type="button"
                            onClick={() => removeLootBoxItem(item.id)}
                            className="remove-loot-item-btn"
                          >
                            ×
                </button>
                        )}
            </div>
              ))}
            </div>
                  <small className="weight-explanation">
                    Higher weight = higher chance. Total weight: {lootBoxItems.reduce((sum, item) => sum + item.weight, 0)}
                  </small>
          </div>
        </div>
      )}

            <div className="modal-actions">
                      <button
                type="button"
                className="modal-cancel-btn"
                        onClick={() => {
                  setNewShopItemName('');
                  setNewShopItemDescription('');
                  setNewShopItemPrice('');
                  setNewShopItemIcon('🎁');
                  setLootBoxName('');
                  setLootBoxDescription('');
                  setLootBoxPrice('');
                  setLootBoxItems([{ id: 1, name: '', weight: 1, icon: '🎁' }]);
                  setShowAddShopItemModal(false);
                }}
              >
                Cancel
                      </button>
              <button
                type="button"
                className="modal-submit-btn"
                onClick={createShopItem}
              >
                {editingShopItem ? (shopItemModalTab === 'normal' ? 'Update Item' : 'Update Loot Box') : (shopItemModalTab === 'normal' ? 'Create Item' : 'Create Loot Box')}
              </button>
            </div>

            <button className="modal-close" onClick={() => setShowAddShopItemModal(false)}>×</button>
          </div>
        </div>
      )}

      {/* BOARD CONTEXT MENU */}
      {contextMenuBoard && (
        <div
          className="board-context-menu"
          style={{
            position: 'fixed',
            left: contextMenuPosition.x,
            top: contextMenuPosition.y,
            zIndex: 1000
          }}
        >
          <div className="context-menu-item" onClick={() => duplicateBoard(contextMenuBoard)}>
             Duplicate
          </div>
          <div className="context-menu-item" onClick={() => renameBoard(contextMenuBoard)}>
             Rename
          </div>
          {boards.findIndex(b => b.id === contextMenuBoard.id) > 0 && (
            <div className="context-menu-item delete" onClick={() => deleteBoard(contextMenuBoard)}>
               Delete
            </div>
          )}
        </div>
      )}

      {/* GEM PURCHASE MODAL */}
      {showGemPurchaseModal && (
        <div className="modal-backdrop" onClick={() => setShowGemPurchaseModal(false)}>
          <div className="modal gem-purchase-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>💎 Buy Gems</h2>
            </div>

            <div className="gem-purchase-content">
              <div className="exchange-rate-info">
                <p>Exchange Rate: <strong>{gemsPerCoinExchange} coins = 1 gem</strong></p>
                <p className="rate-description">You can change this rate in Settings → Coin Settings</p>
              </div>

              <div className="purchase-section">
                <label htmlFor="gem-amount">Number of Gems to Buy:</label>
                <input
                  id="gem-amount"
                  type="number"
                  min="1"
                  max="100"
                  value={gemPurchaseAmount}
                  onChange={(e) => {
                    setGemPurchaseAmount(Math.max(1, parseInt(e.target.value) || 1));
                    setShowInsufficientFunds(false);
                  }}
                />

                <div className="purchase-summary">
                  <div className="summary-row">
                    <span>Gems:</span>
                    <span>{gemPurchaseAmount}</span>
                  </div>
                  <div className="summary-row">
                    <span>Cost:</span>
                    <span>{gemPurchaseAmount * gemsPerCoinExchange} coins</span>
                  </div>
                  <div className="summary-row total">
                    <span>Current Balance:</span>
                    <span>{coins} coins, {gems} gems</span>
                  </div>
                </div>

                {showInsufficientFunds && (
                  <div className="insufficient-funds">
                    ⚠️ You don't have enough coins for this purchase
                  </div>
                )}
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowGemPurchaseModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={() => {
                  const cost = gemPurchaseAmount * gemsPerCoinExchange;
                  const confirmed = window.confirm(`Purchase ${gemPurchaseAmount} gems for ${cost} coins?`);
                  if (!confirmed) return;

                  if (cost <= coins) {
                    setCoins(prev => prev - cost);
                    setGems(prev => prev + gemPurchaseAmount);
                    setShowGemPurchaseModal(false);
                    setGemPurchaseAmount(1);
                    setShowInsufficientFunds(false);
                    // Show success message
                    alert(`Successfully purchased ${gemPurchaseAmount} gems for ${cost} coins!`);
                  } else {
                    setShowInsufficientFunds(true);
                  }
                }}
              >
                Buy Gems
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Helper functions
function getTotalXpForLevel(level) {
  return level * 100;
}

export default App;