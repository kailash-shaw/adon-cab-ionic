import {
  Component,
  OnInit,
} from '@angular/core';
import {
  AlertController, LoadingController
} from '@ionic/angular';

import { Router, ActivatedRoute } from '@angular/router';

import { ApiService } from '../services/api.service';

import { NetworkService, ConnectionStatus } from '../services/offline/network.service';

@Component( {
  selector: 'app-task-complete',
  templateUrl: './task-complete.page.html',
  styleUrls: ['./task-complete.page.scss'],
} )
export class TaskCompletePage implements OnInit {
  res: any;
  keepLogin = true;
  loginErr = {
    errStatus: false,
    msg: ''
  };
  // taskDetailUrl: any='task_details.php?task_id=';
  taskDetailUrl: any = 'campaign-list';
  job_type: any;
  task_id: any;
  file_count: any = 0;
  jobDetail: any;
  userInfo: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    public alertCtrl: AlertController,
    private api: ApiService,
    private router: Router,
    private network: NetworkService,
    private loadingCtrl: LoadingController,

  ) { }

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.job_type = localStorage.getItem( 'job_type' );
    this.file_count = this.activatedRoute.snapshot.paramMap.get( 'file_count' );
    this.task_id = this.activatedRoute.snapshot.paramMap.get( 'task_id' );
    this.userInfo = JSON.parse( localStorage.getItem( 'userInfo' ) );

    await this.getJobDetail();
  }


  async getJobDetail() {
    await this.api.authApiGetData( `${this.taskDetailUrl}/${this.task_id}`, true ).then( async ( res: any ) => {
      this.jobDetail = await res.campaginList;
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
      }

    );
  }

  async rootRedirection( url ) {
    if ( this.network.getCurrentNetworkStatus() !== ConnectionStatus.Offline ) {
      const loading = await this.loadingCtrl.create();
      await loading.present();
      if ( this.router.navigate( ['/task-detail/' + url] ) ) {
        await loading.dismiss();
      }
    } else {
      alert( 'You are offline' );
      return false;
    }
  }
}
