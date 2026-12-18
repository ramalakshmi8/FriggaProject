import React,{useEffect,useState} from 'react';
import axios from 'axios';
import {serverUrl} from '../App';
import {Link,useNavigate} from 'react-router-dom';
import {useDispatch} from 'react-redux';
import {getCurrentUser} from '../services/api';

export default function PaymentSuccess(){
  const [status,setStatus]=useState('Checking payment…');
  const [confirmed,setConfirmed]=useState(false);
  const [countdown,setCountdown]=useState(3);
  const dispatch=useDispatch();
  const navigate=useNavigate();

  useEffect(()=>{
    let active=true,timer,attempts=0;
    const id=new URLSearchParams(location.search).get('session_id');

    async function check(){
      if(!id){setStatus('No payment session supplied');return;}
      try{
        const {data}=await axios.get(`${serverUrl}/api/credit/status/${encodeURIComponent(id)}`,{withCredentials:true});
        if(!active)return;
        if(data.confirmed){
          setConfirmed(true);
          setStatus('Payment successful!');
          getCurrentUser(dispatch);
        }else if(++attempts<15){
          setStatus('Confirming payment…');
          timer=setTimeout(check,2000);
        }else setStatus('Payment not confirmed yet. Check again later.');
      }catch{
        if(active)setStatus('Unable to verify payment. Sign in and try again.');
      }
    }
    check();
    return()=>{active=false;clearTimeout(timer);};
  },[dispatch]);

  useEffect(()=>{
    if(!confirmed)return;
    const countdownTimer=setInterval(()=>{
      setCountdown(current=>{
        if(current<=1){
          clearInterval(countdownTimer);
          navigate('/',{replace:true});
          return 0;
        }
        return current-1;
      });
    },1000);
    return()=>clearInterval(countdownTimer);
  },[confirmed,navigate]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
        {confirmed ? (
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <svg aria-hidden="true" className="h-12 w-12 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.5l4 4L19 7"/>
            </svg>
          </div>
        ) : (
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
        )}
        <h1 role="status" className="text-2xl font-bold text-gray-900">{status}</h1>
        {confirmed ? (
          <>
            <p className="mt-3 text-gray-600">Credits have been added to your account.</p>
            <p className="mt-2 text-sm text-gray-500">Returning home in {countdown}…</p>
          </>
        ) : null}
        <Link to="/" className="mt-6 inline-block rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700">
          Return home
        </Link>
      </section>
    </main>
  );
}
