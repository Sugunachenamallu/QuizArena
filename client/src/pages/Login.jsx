import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { playClick } from '../utils/soundEffects';
import { LogIn, Mail, Lock, AlertCircle, Loader } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {

  const { login } = useAuth();
  const navigate = useNavigate();

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);


  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false
    }
  });


  const onSubmit = async (data) => {

    console.log("Login Submitted:", data);

    playClick();

    setErrorMsg('');
    setLoading(true);


    try {

      const result = await login(
        data.email,
        data.password,
        data.rememberMe
      );


      console.log(
        "Login Result:",
        result
      );


      if (result?.success) {

        console.log(
          "Redirecting to dashboard..."
        );

        navigate('/dashboard');

      } else {

        setErrorMsg(
          result?.message ||
          "Invalid email or password"
        );

      }


    } catch(error) {

      console.error(
        "Login Page Error:",
        error
      );

      setErrorMsg(
        error.message ||
        "Something went wrong"
      );


    } finally {

      setLoading(false);

    }

  };



  return (

    <motion.div
      initial={{
        opacity:0,
        scale:0.95
      }}

      animate={{
        opacity:1,
        scale:1
      }}

      transition={{
        duration:0.4
      }}

      className="w-full max-w-md p-8 rounded-3xl glass-panel relative overflow-hidden"
    >


      <div className="text-center space-y-2 mb-8">

        <div className="mx-auto w-12 h-12 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center">

          <LogIn className="h-6 w-6"/>

        </div>


        <h2 className="text-2xl font-bold font-['Outfit']">
          Welcome Back
        </h2>


        <p className="text-sm text-slate-400">
          Log in to enter the QuizVerse rooms
        </p>

      </div>



      {errorMsg && (

        <div className="mb-6 flex items-center space-x-2 bg-rose-500/10 border border-rose-500/20 text-rose-300 p-3 rounded-xl text-sm">

          <AlertCircle className="h-5 w-5"/>

          <span>
            {errorMsg}
          </span>

        </div>

      )}




      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >


        {/* Email */}

        <div className="space-y-1.5">

          <label className="text-xs font-semibold text-slate-300">
            Email Address
          </label>


          <div className="relative">

            <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400"/>


            <input

              type="email"

              placeholder="you@example.com"

              className="w-full pl-10 glass-input text-sm"


              {...register(
                "email",
                {
                  required:
                  "Email is required",

                  pattern:{
                    value:/^\S+@\S+$/i,

                    message:
                    "Enter valid email"
                  }
                }
              )}

            />

          </div>



          {errors.email && (

            <span className="text-rose-400 text-xs">

              {errors.email.message}

            </span>

          )}


        </div>





        {/* Password */}


        <div className="space-y-1.5">


          <label className="text-xs font-semibold text-slate-300">

            Password

          </label>



          <div className="relative">


            <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400"/>



            <input

              type="password"

              placeholder="••••••••"

              className="w-full pl-10 glass-input text-sm"


              {...register(
                "password",
                {

                  required:
                  "Password is required",

                  minLength:{
                    value:6,

                    message:
                    "Minimum 6 characters"
                  }

                }
              )}

            />

          </div>



          {errors.password && (

            <span className="text-rose-400 text-xs">

              {errors.password.message}

            </span>

          )}


        </div>





        {/* Remember Me */}


        <div className="flex justify-between items-center text-xs">


          <label className="flex items-center space-x-2 text-slate-400">


            <input

              type="checkbox"

              {...register("rememberMe")}

            />


            <span>
              Remember me
            </span>


          </label>



          <span className="text-purple-400 cursor-pointer">

            Forgot Password?

          </span>


        </div>





        {/* Button */}


        <button

          type="submit"

          disabled={loading}

          className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold flex items-center justify-center space-x-2 disabled:opacity-50"

        >

          {

          loading ?

          (

            <Loader className="h-5 w-5 animate-spin"/>

          )

          :

          (

            <>

              <LogIn className="h-5 w-5"/>

              <span>
                Log In
              </span>

            </>

          )

          }


        </button>



      </form>





      <p className="text-center text-xs text-slate-400 mt-6">


        Don't have an account?{' '}


        <Link

          to="/register"

          onClick={playClick}

          className="text-cyan-400 hover:text-cyan-300 font-semibold"

        >

          Sign up here

        </Link>


      </p>



    </motion.div>

  );

};


export default Login;