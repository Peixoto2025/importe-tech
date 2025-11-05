
'use client';

import { useState, useEffect } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Link from 'next/link';

interface Collection {
  id: string;
  name: string;
  description: string;
  item_count: number;
  preview_images: string[];
  created_at: string;
  is_public: boolean;
}

interface CollectionItem {
  id: string;
  notes: string;
  added_at: string;
  products: {
    id: string;
    title: string;
    price_min: number;
    price_max: number;
    currency: string;
    category: string;
    canonical_url: string;
    product_images: Array<{ url: string; is_primary: boolean }>;
    suppliers: {
      name: string;
      location: string;
      rating: number;
      verified: boolean;
    };
    sources: { name: string };
  };
}

export default function ColecoesPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [collectionItems, setCollectionItems] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDescription, setNewCollectionDescription] = useState('');

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/collections?user_id=anonymous');
      const data = await response.json();
      setCollections(data.collections || []);
    } catch (error) {
      console.error('Erro ao carregar coleções:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCollectionItems = async (collectionId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/collections/${collectionId}`);
      const data = await response.json();
      setCollectionItems(data.collection?.collection_items || []);
    } catch (error) {
      console.error('Erro ao carregar itens da coleção:', error);
    }
  };

  const createCollection = async () => {
    if (!newCollectionName.trim()) return;

    try {
      const response = await fetch('http://localhost:3001/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCollectionName,
          description: newCollectionDescription,
          user_id: 'anonymous'
        })
      });

      if (response.ok) {
        setShowCreateModal(false);
        setNewCollectionName('');
        setNewCollectionDescription('');
        loadCollections();
      }
    } catch (error) {
      console.error('Erro ao criar coleção:', error);
    }
  };

  const deleteCollection = async (collectionId: string) => {
    if (!confirm('Tem certeza que deseja excluir esta coleção?')) return;

    try {
      const response = await fetch(`http://localhost:3001/api/collections/${collectionId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        loadCollections();
        if (selectedCollection?.id === collectionId) {
          setSelectedCollection(null);
          setCollectionItems([]);
        }
      }
    } catch (error) {
      console.error('Erro ao excluir coleção:', error);
    }
  };

  const removeFromCollection = async (collectionId: string, itemId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/collections/${collectionId}/items/${itemId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setCollectionItems(prev => prev.filter(item => item.id !== itemId));
        loadCollections(); // Atualizar contador
      }
    } catch (error) {
      console.error('Erro ao remover item:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/metabusca">
                <Button variant="outline">
                  <i className="ri-arrow-left-line mr-2"></i>
                  Voltar à Busca
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Minhas Coleções</h1>
                <p className="text-gray-600 mt-1">
                  Organize seus produtos salvos em coleções personalizadas
                </p>
              </div>
            </div>
            <Button onClick={() => setShowCreateModal(true)}>
              <i className="ri-add-line mr-2"></i>
              Nova Coleção
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de Coleções */}
          <div className="lg:col-span-1">
            <Card>
              <div className="p-4 border-b">
                <h2 className="font-semibold text-gray-900">Coleções ({collections.length})</h2>
              </div>
              
              {loading ? (
                <div className="p-6 text-center">
                  <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                  <p className="text-gray-600 text-sm">Carregando...</p>
                </div>
              ) : collections.length > 0 ? (
                <div className="divide-y">
                  {collections.map((collection) => (
                    <div
                      key={collection.id}
                      onClick={() => {
                        setSelectedCollection(collection);
                        loadCollectionItems(collection.id);
                      }}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedCollection?.id === collection.id ? 'bg-blue-50 border-r-4 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 mb-1">{collection.name}</h3>
                          {collection.description && (
                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                              {collection.description}
                            </p>
                          )}
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span className="flex items-center">
                              <i className="ri-bookmark-line mr-1"></i>
                              {collection.item_count} itens
                            </span>
                            <span className="flex items-center">
                              <i className="ri-time-line mr-1"></i>
                              {new Date(collection.created_at).toLocaleDateString('pt-BR')}
                            </span>
                            {collection.is_public && (
                              <span className="flex items-center text-green-600">
                                <i className="ri-global-line mr-1"></i>
                                Pública
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-1 ml-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteCollection(collection.id);
                            }}
                            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <i className="ri-delete-bin-line text-sm"></i>
                          </button>
                        </div>
                      </div>
                      
                      {/* Preview de imagens */}
                      {collection.preview_images.length > 0 && (
                        <div className="flex space-x-1 mt-3">
                          {collection.preview_images.slice(0, 4).map((image, index) => (
                            <div
                              key={index}
                              className="w-12 h-12 bg-gray-100 rounded overflow-hidden"
                            >
                              <img
                                src={image}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))}
                          {collection.preview_images.length > 4 && (
                            <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                              <span className="text-xs text-gray-500">
                                +{collection.preview_images.length - 4}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center">
                  <i className="ri-bookmark-line text-4xl text-gray-300 mb-3"></i>
                  <h3 className="font-medium text-gray-900 mb-1">Nenhuma coleção ainda</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Crie sua primeira coleção para organizar produtos
                  </p>
                  <Button onClick={() => setShowCreateModal(true)} size="sm">
                    Criar Coleção
                  </Button>
                </div>
              )}
            </Card>
          </div>

          {/* Itens da Coleção Selecionada */}
          <div className="lg:col-span-2">
            {selectedCollection ? (
              <Card>
                <div className="p-4 border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-semibold text-gray-900">{selectedCollection.name}</h2>
                      {selectedCollection.description && (
                        <p className="text-gray-600 text-sm mt-1">{selectedCollection.description}</p>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      {collectionItems.length} itens
                    </span>
                  </div>
                </div>

                {collectionItems.length > 0 ? (
                  <div className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {collectionItems.map((item) => (
                        <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex space-x-4">
                            <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                              {item.products.product_images?.find(img => img.is_primary)?.url ? (
                                <img
                                  src={item.products.product_images.find(img => img.is_primary)?.url}
                                  alt={item.products.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <i className="ri-image-line text-xl text-gray-400"></i>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-gray-900 line-clamp-2 mb-2">
                                {item.products.title}
                              </h3>
                              
                              <div className="space-y-1 mb-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-lg font-bold text-blue-600">
                                    ${item.products.price_min?.toFixed(2) || '0.00'}
                                    {item.products.price_max && item.products.price_max !== item.products.price_min && (
                                      <span className="text-sm font-normal text-gray-500 ml-1">
                                        - ${item.products.price_max.toFixed(2)}
                                      </span>
                                    )}
                                  </span>
                                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                    {item.products.sources?.name}
                                  </span>
                                </div>
                                
                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                  <i className="ri-map-pin-line"></i>
                                  <span>{item.products.suppliers?.location || 'China'}</span>
                                  {item.products.suppliers?.verified && (
                                    <i className="ri-verified-badge-line text-green-500"></i>
                                  )}
                                </div>
                              </div>
                              
                              <div className="flex space-x-2">
                                <Button
                                  onClick={() => window.open(item.products.canonical_url, '_blank')}
                                  size="sm"
                                  variant="outline"
                                  className="flex-1"
                                >
                                  <i className="ri-external-link-line mr-1"></i>
                                  Ver Produto
                                </Button>
                                <Button
                                  onClick={() => removeFromCollection(selectedCollection.id, item.id)}
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600 hover:text-red-700 hover:border-red-300"
                                >
                                  <i className="ri-delete-bin-line"></i>
                                </Button>
                              </div>
                            </div>
                          </div>
                          
                          {item.notes && (
                            <div className="mt-3 pt-3 border-t border-gray-100">
                              <p className="text-sm text-gray-600">
                                <i className="ri-sticky-note-line mr-1"></i>
                                {item.notes}
                              </p>
                            </div>
                          )}
                          
                          <div className="mt-2 text-xs text-gray-500">
                            Adicionado em {new Date(item.added_at).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <i className="ri-inbox-line text-4xl text-gray-300 mb-3"></i>
                    <h3 className="font-medium text-gray-900 mb-1">Coleção vazia</h3>
                    <p className="text-gray-600 text-sm">
                      Esta coleção ainda não tem produtos salvos
                    </p>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="p-8 text-center">
                <i className="ri-folder-open-line text-4xl text-gray-300 mb-3"></i>
                <h3 className="font-medium text-gray-900 mb-1">Selecione uma coleção</h3>
                <p className="text-gray-600 text-sm">
                  Escolha uma coleção na lista ao lado para ver seus produtos
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Criar Coleção */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div 
              className="fixed inset-0 bg-black bg-opacity-25 transition-opacity"
              onClick={() => setShowCreateModal(false)}
            />
            
            <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Nova Coleção</h3>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <i className="ri-close-line text-xl"></i>
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nome da Coleção *
                    </label>
                    <input
                      type="text"
                      value={newCollectionName}
                      onChange={(e) => setNewCollectionName(e.target.value)}
                      placeholder="Ex: Eletrônicos para Revenda"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descrição (opcional)
                    </label>
                    <textarea
                      value={newCollectionDescription}
                      onChange={(e) => setNewCollectionDescription(e.target.value)}
                      placeholder="Descreva o propósito desta coleção..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                  <Button
                    onClick={() => setShowCreateModal(false)}
                    variant="outline"
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={createCollection}
                    disabled={!newCollectionName.trim()}
                    className="flex-1"
                  >
                    Criar Coleção
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
