import React, { createContext, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { menuApi, categoryApi } from '../api/api';

const MenuContext = createContext();

/**
 * Provides global menu & category CRUD operations backed by React Query and Axios.
 */
export const MenuProvider = ({ children }) => {
  const queryClient = useQueryClient();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await categoryApi.getAll()).data,
  });

  const getMenus = async ({ page = 1, limit = 10, category_id = '', search = '' } = {}) => {
    const params = { page, limit };
    if (category_id && category_id !== 'all') params.category_id = category_id;
    if (search && search.trim()) params.search = search.trim();
    const res = await menuApi.getAll(params);
    return res.data;
  };

  const getMenuById = async (idOrSlug) => {
    const res = await menuApi.getBySlugOrId(idOrSlug);
    return res.data;
  };

  const invalidateMenuQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-menus'] });
    queryClient.invalidateQueries({ queryKey: ['menus-catalog'] });
    queryClient.invalidateQueries({ queryKey: ['home-menus'] });
  };

  const addMenu = useMutation({
    mutationFn: (formData) => menuApi.create(formData),
    onSuccess: invalidateMenuQueries,
  });

  const updateMenu = useMutation({
    mutationFn: ({ id, data }) => menuApi.update(id, data),
    onSuccess: invalidateMenuQueries,
  });

  const deleteMenu = useMutation({
    mutationFn: (id) => menuApi.delete(id),
    onSuccess: invalidateMenuQueries,
  });

  const toggleFavorite = useMutation({
    mutationFn: (id) => menuApi.toggleFavorite(id),
    onSuccess: invalidateMenuQueries,
  });

  return (
    <MenuContext.Provider
      value={{
        categories,
        getMenus,
        getMenuById,
        addMenu,
        updateMenu,
        deleteMenu,
        toggleFavorite,
      }}
    >
      {children}
    </MenuContext.Provider>
  );
};

export const useMenus = () => useContext(MenuContext);
