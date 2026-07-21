import React, {
  createContext,
  useState,
  useEffect,
  useContext
} from 'react';

import api from '../services/api';


const AuthContext = createContext();


export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);



  // Check existing login

  useEffect(() => {

    const checkLoginStatus = async () => {

      const token = localStorage.getItem(
        'quizverse_token'
      );


      if (token) {

        try {

          const response = await api.get(
            '/auth/me'
          );


          const res = response.data || response;


          console.log(
            "Current User:",
            res
          );


          if (res.success) {

            setUser(
              res.user ||
              res.data
            );

          } else {

            localStorage.removeItem(
              'quizverse_token'
            );

          }


        } catch(error) {

          console.error(
            "Token verification failed",
            error
          );


          localStorage.removeItem(
            'quizverse_token'
          );

        }

      }


      setLoading(false);

    };


    checkLoginStatus();


  }, []);






  // LOGIN

  const login = async (
    email,
    password,
    rememberMe = false
  ) => {


    setLoading(true);


    try {


      const response = await api.post(
        '/auth/login',
        {
          email,
          password
        }
      );



      const res =
        response.data || response;



      console.log(
        "Login Response:",
        res
      );



      if (res.success) {


        localStorage.setItem(
          'quizverse_token',
          res.token
        );



        if (rememberMe) {

          localStorage.setItem(
            'quizverse_remember',
            'true'
          );

        } else {

          localStorage.removeItem(
            'quizverse_remember'
          );

        }





        // Get profile

        const profileResponse =
          await api.get('/auth/me');



        const profile =
          profileResponse.data ||
          profileResponse;



        console.log(
          "Profile Response:",
          profile
        );



        setUser(
          profile.user ||
          profile.data ||
          profile
        );



        return {
          success:true
        };


      }



      return {

        success:false,

        message:
          res.message ||
          "Invalid email or password"

      };



    } catch(error) {


      console.error(
        "Login Error:",
        error.response?.data ||
        error.message
      );


      return {

        success:false,

        message:
          error.response?.data?.message ||
          "Server error"

      };


    } finally {


      setLoading(false);


    }

  };







  // REGISTER

  const register = async (
    username,
    email,
    password
  ) => {


    setLoading(true);


    try {


      const response =
        await api.post(
          '/auth/register',
          {
            username,
            email,
            password
          }
        );


      const res =
        response.data || response;



      if(res.success){


        localStorage.setItem(
          'quizverse_token',
          res.token
        );


        const profileResponse =
          await api.get('/auth/me');


        const profile =
          profileResponse.data ||
          profileResponse;



        setUser(
          profile.user ||
          profile.data ||
          profile
        );


        return {
          success:true
        };


      }



      return {

        success:false,

        message:
          res.message ||
          "Registration failed"

      };



    } catch(error){


      console.error(
        "Register Error:",
        error
      );


      return {

        success:false,

        message:
          error.message ||
          "Server error"

      };


    } finally {


      setLoading(false);


    }

  };







  // LOGOUT

  const logout = () => {

    localStorage.removeItem(
      'quizverse_token'
    );

    localStorage.removeItem(
      'quizverse_remember'
    );


    setUser(null);

  };







  // REFRESH USER

  const refreshUser = async () => {

    try {


      const response =
        await api.get('/auth/me');


      const profile =
        response.data ||
        response;



      setUser(
        profile.user ||
        profile.data ||
        profile
      );


    } catch(error){


      console.error(
        "Refresh user failed",
        error
      );

    }

  };






  return (

    <AuthContext.Provider

      value={{
        user,
        setUser,
        loading,
        login,
        register,
        logout,
        refreshUser
      }}

    >

      {children}

    </AuthContext.Provider>

  );

};




export const useAuth = () =>
  useContext(AuthContext);