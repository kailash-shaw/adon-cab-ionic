import { Component, OnInit } from '@angular/core';
import { MenuController, LoadingController, Platform } from '@ionic/angular';

import { NetworkService, ConnectionStatus } from '../services/offline/network.service';


import { ApiService } from './../services/api.service';

import { Router, ActivatedRoute } from '@angular/router';


@Component( {
  selector: 'app-earning',
  templateUrl: './earning.page.html',
  styleUrls: ['./earning.page.scss'],
} )
export class EarningPage implements OnInit {
  res: any;
  keepLogin = true;
  loginErr = {
    errStatus: false,
    msg: ''
  };
  jobsData: any = [];
  userInfo: any;

  url: any = 'my-earning';
  vehicleListUrl: any = 'get-user-vehicle-list';

  vehicleList: any = [];


  isItemAvailable = false;

  campaignCount: any = 0;
  totalAmount: any = 0;


  constructor(
    private activatedRoute: ActivatedRoute,
    private menuCtrl: MenuController,
    private api: ApiService,
    private network: NetworkService,
    private loadingCtrl: LoadingController,
    private router: Router
  ) { }


  async ngOnInit() {
    await this.load();
  }

  async load() {
    /***:- Menu activator -:***/
    this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );

    /***:- Load Jobs Data -:***/
    await this.listData();

    await this.userVehicleList();
  }


  async userVehicleList() {
    await this.api.authApiGetData( `${this.vehicleListUrl}`, true ).then( async ( res: any ) => {
      this.vehicleList = await res.vehicleList;

    },
      err => {
        console.log( 'err', err );
        if ( err.status === 401 ) {
          alert( err.error.message );
          localStorage.clear();
          this.router.navigate( ['/login'] );
        } else {
          alert( 'ngOnInit:=>' + JSON.stringify( err ) );
        }
      } );
  }



  async getJobsList() {
    await this.api.authApiGetData( `${this.url}`, true ).then( async ( res: any ) => {
      console.log( 'resres', res );

      // this.isItemAvailable=true;



      this.jobsData = await res.campaginList;
      this.jobsData.map( ( d, i ) => {
        const val = isNaN( d.amount ) ? 0 : parseFloat( d.amount );
        this.totalAmount += val;
      } );
      this.campaignCount = await res.campaginList.length;

      console.log( this.campaignCount );

      // if ( this.jobsData.length==0 ) {
      //   this.isItemAvailable=true;
      // } else {
      //   this.isItemAvailable=false;
      // }
      // console.log( 'this.jobsDatathis.jobsData', this.jobsData );

    },
      err => {
        console.log( 'err', err );
        if ( err.status === 401 ) {
          alert( err.error.message );
          localStorage.clear();
          this.router.navigate( ['/login'] );
        } else {
          alert( 'ngOnInit:=>' + JSON.stringify( err ) );
        }

      } );
  }

  async listData() {

    await this.getJobsList();
    /*if ( this.network.getCurrentNetworkStatus()!=ConnectionStatus.Offline ) {
      await this.getJobsList();
    } else {
      alert( 'You are offline.' );
    }*/

  }

  async rootRedirection( url ) {


    const loading = await this.loadingCtrl.create();
    await loading.present();
    this.router
      .navigate( ['/file-upload/' + url] )
      .then( async () => {
        await loading.dismiss();
      } );

    /*if ( this.network.getCurrentNetworkStatus()!=ConnectionStatus.Offline ) {
      const loading=await this.loadingCtrl.create();
      await loading.present();
      if ( this.router.navigate( ['/file-upload/'+url] ) ) {
        await loading.dismiss();
      }
    } else {
      alert( 'You are offline' );
      return false;
    }*/
  }


  getItems( ev: any ) {


    // Reset items back to all of the items
    // this.listData();

    // set val to the value of the searchbar
    const val = ev.target.value;
    console.log( 'valvalval', val );

    // if the value is an empty string don't filter the items
    if ( val && val.trim() !== '' ) {
      this.jobsData = this.jobsData.filter( ( item ) => {

        console.log( item.name.toLowerCase() );
        console.log( item.name.toLowerCase().indexOf( val.toLowerCase() ) > -1 );

        return ( item.name.toLowerCase().indexOf( val.toLowerCase() ) > -1 );
      } );

      if ( this.jobsData.length === 0 ) {
        this.isItemAvailable = true;
      } else {
        this.isItemAvailable = false;
      }

    } else {
      this.listData();
      this.isItemAvailable = false;
    }



  }



  async ionRefresh( event ) {
    await this.listData();
    setTimeout( () => {
      event.target.complete();
    }, 5000 );
  }


}
