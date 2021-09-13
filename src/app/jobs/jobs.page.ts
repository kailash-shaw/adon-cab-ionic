import { Component, OnInit } from '@angular/core';
import { MenuController, LoadingController } from '@ionic/angular';

import { NetworkService, ConnectionStatus } from '../services/offline/network.service';


import { ApiService } from './../services/api.service';

import { Router, ActivatedRoute } from '@angular/router';


@Component( {
  selector: 'app-jobs',
  templateUrl: './jobs.page.html',
  styleUrls: ['./jobs.page.scss'],
} )
export class JobsPage implements OnInit {
  jobsData: any = [];
  userInfo: any;

  url: any = 'campaign-list';
  // job_type: string;

  // localStorage.getItem( 'userInfo', user );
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
    this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );

    /***:- Load Jobs Data -:***/
    await this.listData();
  }

  async getJobsList() {
    await this.api.authApiGetData( `${this.url}`, true ).then( async ( res: any ) => {

      this.jobsData = await res.campaginList;
    },
      err => alert( 'ngOnInit:=>' + JSON.stringify( err ) ) );
  }

  async listData() {
    await this.getJobsList();

  }

  async rootRedirection( url ) {

    const loading = await this.loadingCtrl.create();
    await loading.present();


    localStorage.setItem( 'job_type', url );

    if ( this.router.navigate( ['/task-list/' + url] ) ) {
      await loading.dismiss();
    }
  }

  async ionRefresh( event ) {
    console.log( 'Begin async operation' );
    await this.listData();
    setTimeout( () => {
      console.log( 'Async operation has ended' );
      event.target.complete();
    }, 5000 );
  }

}
