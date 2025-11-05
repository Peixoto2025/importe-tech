
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase-client';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  document: string;
  plan: string;
  avatar: string;
  type: 'client' | 'admin';
}

export default function PerfilPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'perfil' | 'senha' | 'configuracoes'>('perfil');
  const [isEditing, setIsEditing] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const [profile, setProfile] = useState<UserProfile>({
    id: '',
    name: '',
    email: '',
    phone: '',
    company: '',
    document: '',
    plan: 'Básico',
    avatar: '',
    type: 'client'
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Carregar dados reais do usuário
  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileData) {
        setProfile({
          id: user.id,
          name: profileData.full_name || 'Usuário',
          email: user.email || '',
          phone: profileData.phone || '',
          company: profileData.company_name || '',
          document: profileData.cnpj || '',
          plan: profileData.plan || 'Básico',
          avatar: profileData.avatar_url || '',
          type: profileData.is_admin ? 'admin' : 'client'
        });
      }
    } catch (error) {
      console.error('Erro ao carregar perfil:', error);
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      setUploadingPhoto(true);
      
      // Gerar nome único para o arquivo
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Upload do arquivo para o Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        console.error('Erro no upload:', uploadError);
        throw uploadError;
      }

      // Obter URL público da imagem
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Erro ao fazer upload da imagem:', error);
      return null;
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleProfileUpdate = async () => {
    try {
      setSaving(true);

      // Validações básicas
      if (!profile.name.trim()) {
        alert('Nome é obrigatório');
        return;
      }

      if (profile.phone && !/^[\d\s\-\(\)\+]{10,}$/.test(profile.phone.replace(/\s/g, ''))) {
        alert('Telefone deve ter pelo menos 10 dígitos');
        return;
      }

      if (profile.document && !/^\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}$/.test(profile.document.replace(/[^\d]/g, '').replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5'))) {
        // Validação básica de CNPJ (formato)
        if (profile.document.length > 0) {
          alert('CNPJ deve ter formato válido (XX.XXX.XXX/XXXX-XX)');
          return;
        }
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profile.name.trim(),
          phone: profile.phone.trim() || null,
          company_name: profile.company.trim() || null,
          cnpj: profile.document.trim() || null,
          avatar_url: profile.avatar || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.id);

      if (error) throw error;

      setIsEditing(false);
      
      // Feedback visual de sucesso
      const originalText = 'Salvar Alterações';
      const button = document.querySelector('[data-save-button]') as HTMLButtonElement;
      if (button) {
        button.textContent = '✓ Salvo!';
        button.className = button.className.replace('bg-[#0F3D6D]', 'bg-[#16A34A]');
        setTimeout(() => {
          button.textContent = originalText;
          button.className = button.className.replace('bg-[#16A34A]', 'bg-[#0F3D6D]');
        }, 2000);
      }

    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      alert('Erro ao atualizar perfil. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!passwordForm.newPassword || !passwordForm.confirmPassword) {
      alert('Preencha todos os campos de senha');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      alert('Nova senha deve ter pelo menos 6 caracteres');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('As senhas não coincidem');
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: passwordForm.newPassword
      });

      if (error) throw error;

      alert('Senha alterada com sucesso!');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      alert('Erro ao alterar senha. Tente novamente.');
    }
  };

  const handleLogout = async () => {
    if (confirm('Tem certeza que deseja sair?')) {
      await supabase.auth.signOut();
      router.push('/auth/login');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione apenas arquivos de imagem.');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('A imagem deve ter no máximo 5MB.');
      return;
    }

    // Upload para Supabase Storage
    const imageUrl = await uploadImage(file);
    
    if (imageUrl) {
      setProfile({ ...profile, avatar: imageUrl });
      setShowPhotoModal(false);
      
      // Auto-salvar a nova imagem
      try {
        await supabase
          .from('profiles')
          .update({ 
            avatar_url: imageUrl,
            updated_at: new Date().toISOString()
          })
          .eq('id', profile.id);
      } catch (error) {
        console.error('Erro ao salvar avatar:', error);
      }
    } else {
      alert('Erro ao fazer upload da imagem. Tente novamente.');
    }
  };

  const photoOptions = [
    { id: '1', url: 'https://readdy.ai/api/search-image?query=professional%20business%20person%20avatar%20male%20corporate%20headshot%20clean%20background%20modern%20style&width=200&height=200&seq=profile1&orientation=squarish' },
    { id: '2', url: 'https://readdy.ai/api/search-image?query=business%20professional%20avatar%20female%20corporate%20headshot%20clean%20background%20modern%20professional%20style&width=200&height=200&seq=profile2&orientation=squarish' },
    { id: '3', url: 'https://readdy.ai/api/search-image?query=executive%20business%20avatar%20professional%20headshot%20corporate%20style%20clean%20minimal%20background&width=200&height=200&seq=profile3&orientation=squarish' },
    { id: '4', url: 'https://readdy.ai/api/search-image?query=corporate%20professional%20avatar%20business%20person%20headshot%20clean%20background%20modern%20executive%20style&width=200&height=200&seq=profile4&orientation=squarish' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-[#0F3D6D] border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-4 mb-4">
              <button
                onClick={() => router.back()}
                className="flex items-center justify-center w-10 h-10 text-[#0F172A]/60 hover:text-[#0F172A] hover:bg-white rounded-full transition-colors border border-[#E5E7EB]"
              >
                <i className="ri-arrow-left-line text-lg"></i>
              </button>
              <div>
                <h1 className="text-3xl font-bold text-[#0F172A]">Meu Perfil</h1>
                <p className="text-[#0F172A]/70">Gerencie suas informações pessoais e configurações</p>
              </div>
            </div>
          </div>

          {/* Profile Header */}
          <div className="bg-white rounded-lg shadow-sm border border-[#E5E7EB] p-6 mb-6">
            <div className="flex items-center space-x-6">
              <div className="relative">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-20 h-20 bg-[#0F3D6D] rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                    {profile.name.charAt(0)}
                  </div>
                )}
                <button
                  onClick={() => setShowPhotoModal(true)}
                  disabled={uploadingPhoto}
                  className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#0F3D6D] text-white rounded-full flex items-center justify-center hover:bg-[#0EA5E9] transition-colors shadow-sm disabled:opacity-50"
                >
                  {uploadingPhoto ? (
                    <div className="animate-spin w-4 h-4 border border-white border-t-transparent rounded-full"></div>
                  ) : (
                    <i className="ri-camera-line text-sm"></i>
                  )}
                </button>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-[#0F172A]">{profile.name}</h2>
                <p className="text-[#0F172A]/70">{profile.email}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <Link
                    href="/planos"
                    className="px-3 py-1 bg-[#0F3D6D]/10 text-[#0F3D6D] rounded-full text-sm font-medium border border-[#0F3D6D]/20 hover:bg-[#0F3D6D]/20 transition-colors"
                  >
                    Plano {profile.plan}
                  </Link>
                  <span className="px-3 py-1 bg-[#16A34A]/10 text-[#16A34A] rounded-full text-sm font-medium border border-[#16A34A]/20">
                    {profile.type === 'admin' ? 'Administrador' : 'Cliente'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="bg-white rounded-lg shadow-sm border border-[#E5E7EB] mb-6">
            <div className="border-b border-[#E5E7EB]">
              <nav className="flex space-x-8 px-6">
                <button
                  onClick={() => setActiveTab('perfil')}
                  className={`py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeTab === 'perfil'
                      ? 'border-[#0F3D6D] text-[#0F3D6D]'
                      : 'border-transparent text-[#0F172A]/60 hover:text-[#0F172A] hover:border-[#E5E7EB]'
                  }`}
                >
                  <i className="ri-user-line mr-2"></i>
                  Informações Pessoais
                </button>
                <button
                  onClick={() => setActiveTab('senha')}
                  className={`py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeTab === 'senha'
                      ? 'border-[#0F3D6D] text-[#0F3D6D]'
                      : 'border-transparent text-[#0F172A]/60 hover:text-[#0F172A] hover:border-[#E5E7EB]'
                  }`}
                >
                  <i className="ri-lock-line mr-2"></i>
                  Alterar Senha
                </button>
                <button
                  onClick={() => setActiveTab('configuracoes')}
                  className={`py-4 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                    activeTab === 'configuracoes'
                      ? 'border-[#0F3D6D] text-[#0F3D6D]'
                      : 'border-transparent text-[#0F172A]/60 hover:text-[#0F172A] hover:border-[#E5E7EB]'
                  }`}
                >
                  <i className="ri-settings-line mr-4"></i>
                  Configurações
                </button>
              </nav>
            </div>

            <div className="p-6">
              {/* Profile Tab */}
              {activeTab === 'perfil' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-[#0F172A]">Informações Pessoais</h3>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className={`flex items-center space-x-2 px-4 py-2 border rounded-lg transition-colors whitespace-nowrap ${
                        isEditing 
                          ? 'border-[#E5E7EB] text-[#0F172A]/70 hover:bg-[#F8FAFC]'
                          : 'border-[#0F3D6D] text-[#0F3D6D] hover:bg-[#0F3D6D]/5'
                      }`}
                    >
                      <i className={isEditing ? 'ri-close-line' : 'ri-edit-line'}></i>
                      <span>{isEditing ? 'Cancelar' : 'Editar Perfil'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        Nome Completo *
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={profile.name}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#0F3D6D] focus:border-transparent"
                          placeholder="Digite seu nome completo"
                        />
                      ) : (
                        <p className="px-4 py-2 bg-[#F8FAFC] rounded-lg text-[#0F172A] border border-[#E5E7EB]">{profile.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        E-mail
                      </label>
                      <p className="px-4 py-2 bg-[#F8FAFC] rounded-lg text-[#0F172A] border border-[#E5E7EB]">{profile.email}</p>
                      <p className="text-xs text-[#0F172A]/50 mt-1">E-mail não pode ser alterado</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        Telefone
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          value={profile.phone}
                          onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                          className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#0F3D6D] focus:border-transparent"
                          placeholder="(11) 99999-9999"
                        />
                      ) : (
                        <p className="px-4 py-2 bg-[#F8FAFC] rounded-lg text-[#0F172A] border border-[#E5E7EB]">{profile.phone || 'Não informado'}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        Empresa
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={profile.company}
                          onChange={(e) => setProfile({ ...profile, company: e.target.value })}
                          className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#0F3D6D] focus:border-transparent"
                          placeholder="Nome da empresa"
                        />
                      ) : (
                        <p className="px-4 py-2 bg-[#F8FAFC] rounded-lg text-[#0F172A] border border-[#E5E7EB]">{profile.company || 'Não informado'}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        CNPJ
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={profile.document}
                          onChange={(e) => setProfile({ ...profile, document: e.target.value })}
                          className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#0F3D6D] focus:border-transparent"
                          placeholder="XX.XXX.XXX/XXXX-XX"
                        />
                      ) : (
                        <p className="px-4 py-2 bg-[#F8FAFC] rounded-lg text-[#0F172A] border border-[#E5E7EB]">{profile.document || 'Não informado'}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        Plano
                      </label>
                      <p className="px-4 py-2 bg-[#F8FAFC] rounded-lg text-[#0F172A] border border-[#E5E7EB]">{profile.plan}</p>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="flex justify-end space-x-3">
                      <button
                        onClick={() => setIsEditing(false)}
                        disabled={saving}
                        className="px-6 py-2 border border-[#E5E7EB] text-[#0F172A]/70 rounded-lg hover:bg-[#F8FAFC] transition-colors whitespace-nowrap disabled:opacity-50"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleProfileUpdate}
                        disabled={saving}
                        data-save-button
                        className="px-6 py-2 bg-[#0F3D6D] text-white rounded-lg hover:bg-[#2563EB] transition-colors font-medium whitespace-nowrap disabled:opacity-50 flex items-center space-x-2"
                      >
                        {saving ? (
                          <>
                            <div className="animate-spin w-4 h-4 border border-white border-t-transparent rounded-full"></div>
                            <span>Salvando...</span>
                          </>
                        ) : (
                          <span>Salvar Alterações</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Password Tab */}
              {activeTab === 'senha' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-[#0F172A]">Alterar Senha</h3>
                  <div className="max-w-md space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        Senha Atual
                      </label>
                      <input
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                        className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#0F3D6D] focus:border-transparent"
                        placeholder="Digite sua senha atual"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        Nova Senha
                      </label>
                      <input
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#0F3D6D] focus:border-transparent"
                        placeholder="Digite a nova senha (mín. 6 caracteres)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#0F172A] mb-2">
                        Confirmar Nova Senha
                      </label>
                      <input
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                        className="w-full px-4 py-2 border border-[#E5E7EB] rounded-lg focus:ring-2 focus:ring-[#0F3D6D] focus:border-transparent"
                        placeholder="Confirme a nova senha"
                      />
                    </div>
                    <button
                      onClick={handlePasswordChange}
                      className="w-full bg-[#E0202A] text-white py-2 px-4 rounded-lg hover:bg-[#DC2626] transition-colors font-medium whitespace-nowrap"
                    >
                      Alterar Senha
                    </button>
                  </div>
                </div>
              )}

              {/* Settings Tab */}
              {activeTab === 'configuracoes' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-[#0F172A]">Configurações</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border border-[#E5E7EB] rounded-lg">
                      <div>
                        <h4 className="font-medium text-[#0F172A]">Notificações por E-mail</h4>
                        <p className="text-sm text-[#0F172A]/60">Receber atualizações sobre solicitações</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded border-[#E5E7EB] text-[#0F3D6D] focus:ring-[#0F3D6D]" />
                    </div>
                    <div className="flex items-center justify-between p-4 border border-[#E5E7EB] rounded-lg">
                      <div>
                        <h4 className="font-medium text-[#0F172A]">Notificações Push</h4>
                        <p className="text-sm text-[#0F172A]/60">Receber notificações no navegador</p>
                      </div>
                      <input type="checkbox" defaultChecked className="rounded border-[#E5E7EB] text-[#0F3D6D] focus:ring-[#0F3D6D]" />
                    </div>
                    <div className="flex items-center justify-between p-4 border border-[#E5E7EB] rounded-lg">
                      <div>
                        <h4 className="font-medium text-[#0F172A]">Relatórios Semanais</h4>
                        <p className="text-sm text-[#0F172A]/60">Receber resumo semanal por e-mail</p>
                      </div>
                      <input type="checkbox" className="rounded border-[#E5E7EB] text-[#0F3D6D] focus:ring-[#0F3D6D]" />
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#E5E7EB]">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-[#0F172A]">Ajuda e Suporte</h4>
                        <p className="text-sm text-[#0F172A]/60">Precisa de ajuda? Entre em contato conosco</p>
                      </div>
                      <button
                        onClick={() => setShowSupportModal(true)}
                        className="px-4 py-2 bg-[#16A34A] text-white rounded-lg hover:bg-[#15803D] transition-colors whitespace-nowrap shadow-sm"
                      >
                        Abrir Suporte
                      </button>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-[#E5E7EB]">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-[#E0202A]">Sair da Conta</h4>
                        <p className="text-sm text-[#0F172A]/60">Desconectar desta sessão</p>
                      </div>
                      <button
                        onClick={handleLogout}
                        className="px-4 py-2 border border-[#E0202A] text-[#E0202A] rounded-lg hover:bg-[#E0202A]/5 transition-colors whitespace-nowrap"
                      >
                        Sair
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Photo Selection Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#0F172A]">Escolher Foto do Perfil</h3>
              <button
                onClick={() => setShowPhotoModal(false)}
                className="text-[#0F172A]/60 hover:text-[#0F172A]"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>

            {/* Upload personalizado */}
            <div className="mb-6">
              <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-6 text-center hover:border-[#0F3D6D] transition-colors">
                <i className="ri-upload-cloud-line text-3xl text-[#0F3D6D] mb-2"></i>
                <p className="text-sm text-[#0F172A] mb-2">
                  <strong>Clique para enviar</strong> ou arraste uma imagem
                </p>
                <p className="text-xs text-[#0F172A]/60 mb-4">
                  PNG, JPG até 5MB
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="photo-upload"
                  disabled={uploadingPhoto}
                />
                <label
                  htmlFor="photo-upload"
                  className={`inline-block px-4 py-2 rounded-lg transition-colors cursor-pointer text-sm ${
                    uploadingPhoto 
                      ? 'bg-gray-400 text-white cursor-not-allowed' 
                      : 'bg-[#0F3D6D] text-white hover:bg-[#0EA5E9]'
                  }`}
                >
                  {uploadingPhoto ? 'Enviando...' : 'Selecionar Arquivo'}
                </label>
              </div>
            </div>

            <button
              onClick={() => setShowPhotoModal(false)}
              className="w-full px-4 py-2 border border-[#E5E7EB] text-[#0F172A]/70 rounded-lg hover:bg-[#F8FAFC] transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#0F172A]">Ajuda e Suporte</h3>
              <button
                onClick={() => setShowSupportModal(false)}
                className="text-[#0F172A]/60 hover:text-[#0F172A]"
              >
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="space-y-4 mb-6">
              <div className="p-4 bg-[#0F3D6D]/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <i className="ri-chat-3-line text-[#0F3D6D] text-xl"></i>
                  <div>
                    <h4 className="font-medium text-[#0F172A]">Chat ao Vivo</h4>
                    <p className="text-sm text-[#0F172A]/70">Fale conosco agora</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-[#16A34A]/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <i className="ri-whatsapp-line text-[#16A34A] text-xl"></i>
                  <div>
                    <h4 className="font-medium text-[#0F172A]">WhatsApp</h4>
                    <p className="text-sm text-[#0F172A]/70">(11) 99999-9999</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-[#E0202A]/10 rounded-lg">
                <div className="flex items-center space-x-3">
                  <i className="ri-mail-line text-[#E0202A] text-xl"></i>
                  <div>
                    <h4 className="font-medium text-[#0F172A]">E-mail</h4>
                    <p className="text-sm text-[#0F172A]/70">suporte@importetech.com</p>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowSupportModal(false)}
              className="w-full px-4 py-2 bg-[#0F3D6D] text-white rounded-lg hover:bg-[#0EA5E9] transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
