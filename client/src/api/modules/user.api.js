import publicClient from 'api/config/api.services';

const userApi = {
    getAll: () => publicClient.get('user'),
    create: data => publicClient.post('user', data),
    update: (id, data) =>  publicClient.put(`user/${id}`, data),
    delete: (id) => publicClient.delete(`user/${id}`),
    getOne: (id) => publicClient.get(`user/${id}`),
    signUp: (params) => publicClient.get('/user/checkSignup', {params}),
    firebaseSignIn: (idToken) => publicClient.post("/user/firebase", { idToken }),
    signIn: async (data) => {
        const response = await publicClient.post('/user/checkSignin', data);
        // Clear any previous session before storing the new one.
        ['admin', 'idUser', 'userName'].forEach(key => localStorage.removeItem(key));
        localStorage.setItem('token', response.token);
        return response;
    }
};

export default userApi; 
