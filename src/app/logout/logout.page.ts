import { Component, OnInit } from '@angular/core';
import { MenuController, LoadingController, Platform, ModalController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';

import { ApiService } from './../services/api.service';


@Component( {
  selector: 'app-logout',
  templateUrl: './logout.page.html',
  styleUrls: ['./logout.page.scss'],
} )
export class LogoutPage implements OnInit {

  constructor(
    private router: Router,
    private api: ApiService,
    private loadingCtrl: LoadingController,
  ) { }

  url: any = 'logout';


  async ngOnInit() {
    const loading = await this.loadingCtrl.create();
    await loading.present();


    await this.api.authApiGetData( `${this.url}`, true ).then( async ( res: any ) => {
      localStorage.clear();
      setTimeout( async () => {
        if ( this.router.navigate( ['/login'] ) ) {
          await loading.dismiss();

        }
      }, 1000 );

    },
      async ( err ) => {
        await loading.dismiss();
        alert( 'ngOnInit:=>' + JSON.stringify( err ) );
      } );

  }



}
