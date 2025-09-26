'use client';

import React, { useState, useEffect } from 'react';
import { Package, Plus, LogOut, User, Search, Camera, Save, ArrowLeft, Trash2, Edit3 } from 'lucide-react';

// 使用 localStorage 模擬資料庫
const useLocalStorage = <T,>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  };

  return [storedValue, setValue] as const;
};

interface User {
  id: number;
  username: string;
  password: string;
  createdAt: string;
}

interface Product {
  id: number;
  name: string;
  barcode?: string;
  expiryDate: string;
  currentStock: number;
  imageUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

interface StockTransaction {
  id: number;
  productId: number;
  transactionType: 'IN' | 'OUT';
  quantity: number;
  transactionTime: string;
  notes?: string;
}

// 登入組件
const LoginForm = ({ onLogin, users, setUsers }: {
  onLogin: (user: User) => void;
  users: User[];
  setUsers: (users: User[]) => void;
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!username.trim()) {
      setError('請輸入用戶名稱');
      return;
    }
    
    if (password.length !== 4 || !/^\d+$/.test(password)) {
      setError('密碼必須是4位數字');
      return;
    }

    if (isLogin) {
      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        onLogin(user);
      } else {
        setError('用戶名或密碼錯誤');
      }
    } else {
      const existingUser = users.find(u => u.username === username);
      if (existingUser) {
        setError('用戶名已存在');
        return;
      }
      
      const newUser = {
        id: Date.now(),
        username,
        password,
        createdAt: new Date().toISOString()
      };
      
      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      onLogin(newUser);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <Package className="mx-auto h-12 w-12 text-indigo-600 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900">倉儲管理系統</h1>
          <p className="text-gray-600 mt-2">
            {isLogin ? '登入您的帳號' : '建立新帳號'}
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              用戶名稱
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              密碼 (4位數字)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              maxLength={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
            />
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}

          <button
            onClick={handleSubmit}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700"
          >
            {isLogin ? '登入' : '註冊'}
          </button>

          <div className="text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setUsername('');
                setPassword('');
              }}
              className="text-indigo-600 hover:text-indigo-800"
            >
              {isLogin ? '需要註冊新帳號？' : '已有帳號？登入'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// 商品卡片組件
const ProductCard = ({ product, onSelect, isExpiring, isExpired }: {
  product: Product;
  onSelect: (product: Product) => void;
  isExpiring: boolean;
  isExpired: boolean;
}) => {
  const borderClass = isExpired 
    ? 'border-red-400 bg-red-50' 
    : isExpiring 
      ? 'border-yellow-400 bg-yellow-50' 
      : 'border-gray-200 bg-white';

  return (
    <div 
      className={`${borderClass} border-2 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow`}
      onClick={() => onSelect(product)}
    >
      <div className="aspect-square mb-3 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Camera className="h-8 w-8 text-gray-400" />
        )}
      </div>
      
      <div className="space-y-2">
        <h3 className="font-semibold text-gray-900 truncate">{product.name}</h3>
        <p className="text-sm text-gray-600">庫存: {product.currentStock}</p>
        <p className="text-sm text-gray-500">期限: {product.expiryDate}</p>
        {isExpired && (
          <span className="inline-block px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
            已過期
          </span>
        )}
        {isExpiring && !isExpired && (
          <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
            即將過期
          </span>
        )}
      </div>
    </div>
  );
};

// 新增商品表單
const AddProductForm = ({ onSave, onCancel }: {
  onSave: (product: Product, transaction: StockTransaction) => void;
  onCancel: () => void;
}) => {
  const [formData, setFormData] = useState({
    name: '',
    barcode: '',
    expiryDate: '',
    initialStock: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        alert('圖片檔案不能超過4MB');
        return;
      }
      
      setImageFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      alert('請輸入商品名稱');
      return;
    }
    if (!formData.expiryDate) {
      alert('請選擇有效日期');
      return;
    }
    if (!formData.initialStock || parseInt(formData.initialStock) < 0) {
      alert('請輸入正確的初始庫存數量');
      return;
    }
    
    const newProduct: Product = {
      id: Date.now(),
      ...formData,
      currentStock: parseInt(formData.initialStock),
      imageUrl: imagePreview || undefined,
      createdAt: new Date().toISOString()
    };

    const stockTransaction: StockTransaction = {
      id: Date.now() + 1,
      productId: newProduct.id,
      transactionType: 'IN',
      quantity: parseInt(formData.initialStock),
      transactionTime: new Date().toISOString(),
      notes: '初始庫存'
    };

    onSave(newProduct, stockTransaction);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">新增商品</h2>
        <button
          onClick={onCancel}
          className="text-gray-500 hover:text-gray-700"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              商品名稱 *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              商品條碼
            </label>
            <input
              type="text"
              value={formData.barcode}
              onChange={(e) => setFormData({...formData, barcode: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              有效日期 *
            </label>
            <input
              type="date"
              value={formData.expiryDate}
              onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              初始庫存數量 *
            </label>
            <input
              type="number"
              min="0"
              value={formData.initialStock}
              onChange={(e) => setFormData({...formData, initialStock: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black placeholder-gray-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            商品圖片 (最大4MB)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleImageChange}
              className="hidden"
              id="imageUpload"
            />
            
            {imagePreview ? (
              <div className="text-center">
                <img 
                  src={imagePreview} 
                  alt="預覽" 
                  className="mx-auto h-32 w-32 object-cover rounded-lg mb-3"
                />
                <label 
                  htmlFor="imageUpload"
                  className="cursor-pointer text-indigo-600 hover:text-indigo-800"
                >
                  更換圖片
                </label>
              </div>
            ) : (
              <label 
                htmlFor="imageUpload"
                className="cursor-pointer flex flex-col items-center"
              >
                <Camera className="h-8 w-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">點擊上傳商品圖片</span>
              </label>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            <Save className="h-4 w-4 inline-block mr-2" />
            儲存商品
          </button>
        </div>
      </div>
    </div>
  );
};

// 刪除確認對話框
const DeleteConfirmDialog = ({ isOpen, productName, onConfirm, onCancel }: {
  isOpen: boolean;
  productName: string;
  onConfirm: () => void;
  onCancel: () => void;
}) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          確認刪除商品
        </h3>
        <p className="text-gray-600 mb-2">
          確定要刪除商品 {productName} 嗎？
        </p>
        <p className="text-red-600 text-sm mb-6">
          警告: 這將永久刪除商品及其所有庫存記錄，此操作無法復原。
        </p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            確定刪除
          </button>
        </div>
      </div>
    </div>
  );
};

// 商品詳情組件
const ProductDetail = ({ product, onBack, onStockChange, stockTransactions, onUpdateProduct, onDeleteProduct }: {
  product: Product;
  onBack: () => void;
  onStockChange: (transaction: StockTransaction) => void;
  stockTransactions: StockTransaction[];
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: number) => void;
}) => {
  const [inQuantity, setInQuantity] = useState('');
  const [outQuantity, setOutQuantity] = useState('');
  const [isEditingImage, setIsEditingImage] = useState(false);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) {
        alert('圖片檔案不能超過4MB');
        return;
      }
      
      setNewImageFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => setNewImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveImage = () => {
    if (newImagePreview) {
      const updatedProduct = {
        ...product,
        imageUrl: newImagePreview,
        updatedAt: new Date().toISOString()
      };
      onUpdateProduct(updatedProduct);
      setIsEditingImage(false);
      setNewImageFile(null);
      setNewImagePreview(null);
    }
  };

  const handleDeleteProduct = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    onDeleteProduct(product.id);
    onBack();
  };

  const productTransactions = stockTransactions.filter(t => t.productId === product.id)
    .sort((a, b) => new Date(b.transactionTime).getTime() - new Date(a.transactionTime).getTime());

  const handleStockIn = () => {
    if (!inQuantity || parseInt(inQuantity) <= 0) return;
    
    const transaction: StockTransaction = {
      id: Date.now(),
      productId: product.id,
      transactionType: 'IN',
      quantity: parseInt(inQuantity),
      transactionTime: new Date().toISOString(),
      notes: '手動入庫'
    };
    
    onStockChange(transaction);
    setInQuantity('');
  };

  const handleStockOut = () => {
    if (!outQuantity || parseInt(outQuantity) <= 0) return;
    if (parseInt(outQuantity) > product.currentStock) {
      alert('出庫數量不能超過當前庫存');
      return;
    }
    
    const transaction: StockTransaction = {
      id: Date.now(),
      productId: product.id,
      transactionType: 'OUT',
      quantity: parseInt(outQuantity),
      transactionTime: new Date().toISOString(),
      notes: '手動出庫'
    };
    
    onStockChange(transaction);
    setOutQuantity('');
  };

  return (
    <>
      <DeleteConfirmDialog 
        isOpen={showDeleteConfirm}
        productName={product.name}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">{product.name}</h2>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleDeleteProduct}
              className="flex items-center text-red-600 hover:text-red-800 px-3 py-1 rounded border border-red-300 hover:border-red-500"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              刪除商品
            </button>
            <button
              onClick={onBack}
              className="flex items-center text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="h-5 w-5 mr-1" />
              返回
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="relative">
              <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden mb-4">
                {product.imageUrl ? (
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center">
                    <Camera className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">尚未上傳圖片</p>
                  </div>
                )}
              </div>
              
              <button
                onClick={() => setIsEditingImage(!isEditingImage)}
                className="absolute top-2 right-2 bg-white bg-opacity-90 hover:bg-opacity-100 rounded-full p-2 shadow-md"
              >
                <Edit3 className="h-4 w-4 text-gray-600" />
              </button>
            </div>

            {isEditingImage && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  {product.imageUrl ? '更換商品圖片' : '上傳商品圖片'}
                </h4>
                
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={handleImageChange}
                  className="hidden"
                  id="newImageUpload"
                />
                
                {newImagePreview ? (
                  <div className="text-center">
                    <img 
                      src={newImagePreview} 
                      alt="新圖片預覽" 
                      className="mx-auto h-24 w-24 object-cover rounded-lg mb-3"
                    />
                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={handleSaveImage}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                      >
                        儲存圖片
                      </button>
                      <button
                        onClick={() => {
                          setNewImagePreview(null);
                          setNewImageFile(null);
                        }}
                        className="px-3 py-1 bg-gray-500 text-white text-sm rounded hover:bg-gray-600"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                ) : (
                  <label 
                    htmlFor="newImageUpload"
                    className="cursor-pointer flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400"
                  >
                    <Camera className="h-6 w-6 text-gray-400 mb-1" />
                    <span className="text-xs text-gray-600">選擇圖片檔案</span>
                  </label>
                )}
                
                <button
                  onClick={() => {
                    setIsEditingImage(false);
                    setNewImagePreview(null);
                    setNewImageFile(null);
                  }}
                  className="mt-2 text-xs text-gray-500 hover:text-gray-700"
                >
                  完成編輯
                </button>
              </div>
            )}
            
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">條碼：</span>
                <span className="text-gray-900">{product.barcode || '無'}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">有效期限：</span>
                <span className="text-gray-900">{product.expiryDate}</span>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">目前庫存：</span>
                <span className="text-lg font-semibold text-indigo-600">
                  {product.currentStock}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">庫存操作</h3>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  入庫數量
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    min="1"
                    value={inQuantity}
                    onChange={(e) => setInQuantity(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 text-black placeholder-gray-400"
                    placeholder="輸入數量"
                  />
                  <button
                    onClick={handleStockIn}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    確認入庫
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  出庫數量
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    min="1"
                    max={product.currentStock}
                    value={outQuantity}
                    onChange={(e) => setOutQuantity(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-black placeholder-gray-400"
                    placeholder="輸入數量"
                  />
                  <button
                    onClick={handleStockOut}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    確認出庫
                  </button>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-md font-semibold text-gray-900 mb-3">異動記錄</h4>
              <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                {productTransactions.length > 0 ? (
                  <div className="space-y-2">
                    {productTransactions.map(transaction => (
                      <div key={transaction.id} className="flex justify-between items-center text-sm">
                        <div>
                          <span className={`inline-block w-12 text-center rounded px-2 py-1 text-xs ${
                            transaction.transactionType === 'IN' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {transaction.transactionType === 'IN' ? '入庫' : '出庫'}
                          </span>
                          <span className="ml-2 text-gray-600">
                            {transaction.transactionType === 'IN' ? '+' : '-'}{transaction.quantity}
                          </span>
                        </div>
                        <div className="text-gray-500">
                          {new Date(transaction.transactionTime).toLocaleString('zh-TW')}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center">尚無異動記錄</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// 主應用程式
export default function Home() {
  const [users, setUsers] = useLocalStorage<User[]>('users', []);
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('currentUser', null);
  const [products, setProducts] = useLocalStorage<Product[]>('products', []);
  const [stockTransactions, setStockTransactions] = useLocalStorage<StockTransaction[]>('stockTransactions', []);
  const [currentView, setCurrentView] = useState<'dashboard' | 'add-product'>('dashboard');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('dashboard');
  };

  const handleAddProduct = (product: Product, transaction: StockTransaction) => {
    setProducts([...products, product]);
    setStockTransactions([...stockTransactions, transaction]);
    setCurrentView('dashboard');
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    const updatedProducts = products.map(product => 
      product.id === updatedProduct.id ? updatedProduct : product
    );
    setProducts(updatedProducts);
    
    if (selectedProduct && selectedProduct.id === updatedProduct.id) {
      setSelectedProduct(updatedProduct);
    }
  };

  const handleDeleteProduct = (productId: number) => {
    const updatedProducts = products.filter(product => product.id !== productId);
    setProducts(updatedProducts);
    
    const updatedTransactions = stockTransactions.filter(transaction => transaction.productId !== productId);
    setStockTransactions(updatedTransactions);
  };

  const handleStockChange = (transaction: StockTransaction) => {
    const updatedTransactions = [...stockTransactions, transaction];
    setStockTransactions(updatedTransactions);

    const updatedProducts = products.map(product => {
      if (product.id === transaction.productId) {
        const newStock = transaction.transactionType === 'IN' 
          ? product.currentStock + transaction.quantity
          : product.currentStock - transaction.quantity;
        
        return { ...product, currentStock: Math.max(0, newStock) };
      }
      return product;
    });
    
    setProducts(updatedProducts);
    
    if (selectedProduct) {
      const updatedProduct = updatedProducts.find(p => p.id === selectedProduct.id);
      if (updatedProduct) {
        setSelectedProduct(updatedProduct);
      }
    }
  };

  const checkExpiryStatus = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const timeDiff = expiry.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    return {
      isExpired: daysDiff < 0,
      isExpiring: daysDiff >= 0 && daysDiff <= 7
    };
  };

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.barcode && product.barcode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (!currentUser) {
    return <LoginForm onLogin={handleLogin} users={users} setUsers={setUsers} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-indigo-600 mr-3" />
              <h1 className="text-xl font-semibold text-gray-900">倉儲管理系統</h1>
            </div>
            <div className="flex items-center space-x-4">
              <User className="h-5 w-5 text-gray-500" />
              <span className="text-gray-700">{currentUser.username}</span>
              <button
                onClick={handleLogout}
                className="flex items-center text-gray-500 hover:text-gray-700"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'dashboard' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜尋商品名稱或條碼..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-black placeholder-gray-400"
                />
              </div>
              <button
                onClick={() => setCurrentView('add-product')}
                className="ml-4 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                新增商品
              </button>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredProducts.map(product => {
                  const { isExpired, isExpiring } = checkExpiryStatus(product.expiryDate);
                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelect={setSelectedProduct}
                      isExpiring={isExpiring}
                      isExpired={isExpired}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? '找不到相關商品' : '尚未新增任何商品'}
                </h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm ? '請嘗試其他搜尋關鍵字' : '點擊上方按鈕開始新增商品'}
                </p>
                {!searchTerm && (
                  <button
                    onClick={() => setCurrentView('add-product')}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
                  >
                    新增第一個商品
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {currentView === 'add-product' && (
          <AddProductForm
            onSave={handleAddProduct}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}

        {selectedProduct && (
          <ProductDetail
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
            onStockChange={handleStockChange}
            stockTransactions={stockTransactions}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        )}
      </main>
    </div>
  );
}